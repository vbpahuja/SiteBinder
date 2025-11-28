// src/app/api/convert/route.ts

import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import axios from 'axios';
import { PDFDocument } from 'pdf-lib';

export const runtime = 'nodejs';

/**
 * POST /api/convert
 * Crawls a website (same domain only) and converts all pages to a merged PDF
 * 
 * Request body:
 * {
 *   url: string,
 *   crawlMode?: 'single-page' | 'whole-site' (default: 'whole-site'),
 *   includeExternalDocs?: boolean (default: false)
 * }
 */

interface CrawlOptions {
  maxDepth?: number;
  maxPages?: number;
  timeout?: number;
  crawlMode?: 'single-page' | 'whole-site';
  includeExternalDocs?: boolean;
}

const DEFAULT_OPTIONS: CrawlOptions = {
  maxDepth: 3,
  maxPages: 50,
  timeout: 60000,
  crawlMode: 'whole-site',
  includeExternalDocs: false,
};

/**
 * Extract all internal (same-domain) links from HTML
 */
function extractLinksFromHTML(html: string, baseUrl: string): string[] {
  const baseDomain = new URL(baseUrl).hostname;
  const links: Set<string> = new Set();

  // Simple regex to find href attributes
  const hrefRegex = /href=["']([^"']+)["']/gi;
  let match;

  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];

    // Skip anchors, javascript, and other non-http(s) protocols
    if (href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('data:')) {
      continue;
    }

    try {
      const linkUrl = new URL(href, baseUrl);
      const linkDomain = linkUrl.hostname;

      // Only add if same domain
      if (linkDomain === baseDomain) {
        // Normalize URL (remove hash, query params for consistency)
        const normalized = `${linkUrl.protocol}//${linkUrl.hostname}${linkUrl.pathname}`;
        links.add(normalized);
      }
    } catch {
      // Skip invalid URLs
    }
  }

  return Array.from(links);
}

/**
 * Extract external cloud document links (Google Docs, AWS S3, etc.)
 */
function extractExternalDocumentLinks(html: string): Array<{ url: string; type: string }> {
  const externalDocs: Array<{ url: string; type: string }> = [];
  const linkRegex = /href=["']([^"']+)["']/gi;
  let match;

  // Patterns for cloud document services
  const docPatterns = [
    { regex: /docs\.google\.com\/(document|spreadsheets|presentation)/i, type: 'Google Docs' },
    { regex: /drive\.google\.com/i, type: 'Google Drive' },
    { regex: /s3[.\-]([a-z0-9\-]+\.)?amazonaws\.com/i, type: 'AWS S3' },
    { regex: /dropbox\.com/i, type: 'Dropbox' },
    { regex: /onedrive\.live\.com|1drv\.ms/i, type: 'OneDrive' },
  ];

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];

    try {
      const url = new URL(href);
      for (const pattern of docPatterns) {
        if (pattern.regex.test(url.href)) {
          externalDocs.push({ url: url.href, type: pattern.type });
          break;
        }
      }
    } catch {
      // Skip invalid URLs
    }
  }

  return externalDocs;
}

/**
 * Crawl website recursively and collect PDF buffers for each page
 */
async function crawlAndGeneratePDFs(
  startUrl: string,
  browser: any,
  options: CrawlOptions = DEFAULT_OPTIONS
): Promise<Buffer[]> {
  const visited = new Set<string>();
  const contentHashes = new Set<string>(); // Track content hashes to avoid duplicates
  const pdfBuffers: Buffer[] = [];
  const externalDocuments: Array<{ url: string; type: string }> = [];
  
  // In single-page mode, only process the given URL. In whole-site mode, crawl all links.
  const crawlMode = options.crawlMode || 'whole-site';
  
  const queue: Array<{ url: string; depth: number }> = [{ url: startUrl, depth: 0 }];
  const baseDomain = new URL(startUrl).hostname;

  console.log(`[/api/convert] Starting ${crawlMode} mode for domain: ${baseDomain}`);

  // Helper function to compute simple hash of content
  const hashContent = (content: string): string => {
    // Normalize HTML: remove scripts, styles, comments, and whitespace to get stable hash
    let normalized = content
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove scripts
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '') // Remove styles
      .replace(/<!--[\s\S]*?-->/g, '') // Remove comments
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .trim();
    
    // Compute simple hash
    let hash = 0;
    for (let i = 0; i < normalized.length; i++) {
      const char = normalized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  };

  while (queue.length > 0 && pdfBuffers.length < (options.maxPages || DEFAULT_OPTIONS.maxPages!)) {
    const { url, depth } = queue.shift()!;

    // Skip if already visited or depth exceeded
    if (visited.has(url) || depth > (options.maxDepth || DEFAULT_OPTIONS.maxDepth!)) {
      continue;
    }

    visited.add(url);

    try {
      console.log(`[/api/convert] Processing page ${pdfBuffers.length + 1}: ${url} (depth: ${depth})`);

      const page = await browser.newPage();
      
      // Set viewport to mobile phone size (375x812 - iPhone)
      await page.setViewport({ width: 375, height: 812 });
      
      // Inject CSS BEFORE page load to constrain images
      await page.evaluateOnNewDocument(() => {
        const style = document.createElement('style');
        style.textContent = `
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            
            body {
              line-height: 1.3 !important;
              max-width: 100% !important;
              margin: 0 !important;
              padding: 8px !important;
              width: 100%;
            }
            
            img {
              max-width: 100% !important;
              height: auto !important;
              display: block !important;
              page-break-inside: avoid !important;
              margin: 5px 0 !important;
            }
            
            /* Constrain container widths to fit A4 (210mm - margins) */
            main, article, .content, .container, section, div {
              max-width: 100% !important;
              width: 100% !important;
            }
            
            /* Hide ads and unnecessary elements */
            .ad, .advertisement, [class*="ad-"], [id*="ad-"],
            nav, footer, .sidebar, .related, .comments {
              display: none !important;
            }
            
            /* Prevent image upscaling */
            img[width] {
              max-width: 100% !important;
              width: auto !important;
            }
            
            img[height] {
              max-height: 100% !important;
              height: auto !important;
            }
          }
          
          /* Regular display mode */
          img {
            max-width: 100% !important;
            height: auto !important;
            display: block !important;
          }
        `;
        document.head.appendChild(style);
      });
      
      await page.goto(url, { waitUntil: 'networkidle2', timeout: options.timeout || DEFAULT_OPTIONS.timeout });

      // Wait for all images to be fully loaded and rendered
      await page.waitForFunction(
        () => {
          const images = Array.from(document.querySelectorAll('img'));
          return images.every(img => {
            return img.complete && (img.clientWidth > 0 || img.naturalWidth > 0);
          });
        },
        { timeout: 10000 }
      ).catch(() => {
        console.log(`[/api/convert] Some images may not have fully loaded for ${url}`);
      });

      // Add extra delay for images to fully render
      await page.waitForTimeout(1000);

      // Force all images to their display size by setting width/height attributes
      // This prevents Puppeteer from rendering at full resolution
      await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        images.forEach(img => {
          // Get current display dimensions
          const displayWidth = img.clientWidth || img.offsetWidth;
          const displayHeight = img.clientHeight || img.offsetHeight;
          
          // If image has no display dimensions, use computed size or limit to container
          let width = displayWidth;
          let height = displayHeight;
          
          if (width === 0 || !width) {
            // No display width - set max-width to container
            img.style.maxWidth = '100%';
            img.style.width = '100%';
            img.style.height = 'auto';
            return;
          }
          
          // Set explicit width/height to force PDF to use display size
          img.style.width = width + 'px';
          img.style.height = height + 'px';
          img.style.maxWidth = '100%';
          img.style.objectFit = 'contain';
        });
      });

      // Add one more delay after manipulating images
      await page.waitForTimeout(500);

      // Debug: Log image information to understand sizing
      const imageDebugInfo = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'));
        return {
          totalImages: images.length,
          sampleImages: images.slice(0, 5).map((img, i) => ({
            index: i,
            src: img.src?.substring(0, 100),
            width: img.getAttribute('width'),
            height: img.getAttribute('height'),
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            computedWidth: window.getComputedStyle(img).width,
            computedHeight: window.getComputedStyle(img).height,
            clientWidth: img.clientWidth,
            clientHeight: img.clientHeight,
          })),
        };
      });
      
      console.log(`[/api/convert] Image debug info for ${url}:`, JSON.stringify(imageDebugInfo, null, 2));
      const html = await page.content();
      
      // Compute hash of content to detect duplicates
      const contentHash = hashContent(html);
      
      // Skip if this content already exists (duplicate page)
      if (contentHashes.has(contentHash)) {
        console.log(`[/api/convert] ⚠️  Duplicate content detected at ${url} (hash: ${contentHash}) - skipping (same as previously crawled page)`);
        await page.close();
        continue;
      }
      
      console.log(`[/api/convert] New unique content at ${url} (hash: ${contentHash})`);
      contentHashes.add(contentHash);

      // Generate PDF
      const pdfBuffer = await page.pdf({ 
        format: 'A4', 
        printBackground: true,
        scale: 1.0,
        margin: { top: 5, right: 5, bottom: 5, left: 5 },
        displayHeaderFooter: false,
        preferCSSPageSize: true, // Use CSS-defined page size if available
      });
      pdfBuffers.push(pdfBuffer);

      // Extract external cloud document links if enabled
      if (options.includeExternalDocs) {
        const externalDocs = extractExternalDocumentLinks(html);
        for (const doc of externalDocs) {
          const exists = externalDocuments.some(d => d.url === doc.url);
          if (!exists) {
            externalDocuments.push(doc);
            console.log(`[/api/convert] Found external document: ${doc.type} - ${doc.url}`);
          }
        }
      }

      // Extract and queue internal links (only in whole-site mode)
      if (crawlMode === 'whole-site') {
        const links = extractLinksFromHTML(html, url);
        for (const link of links) {
          if (!visited.has(link)) {
            queue.push({ url: link, depth: depth + 1 });
          }
        }
      }

      await page.close();
    } catch (error) {
      console.error(`[/api/convert] Error processing ${url}:`, String(error));
      // Continue with next page on error
    }
  }

  console.log(`[/api/convert] Crawl complete. Generated ${pdfBuffers.length} PDFs.`);

  // If external documents were discovered and inclusion requested, try to fetch/convert them

  if (options.includeExternalDocs && externalDocuments.length > 0) {
    console.log(`[/api/convert] Fetching ${externalDocuments.length} external documents...`);
    try {
      const externalBuffers = await fetchExternalDocsBuffers(externalDocuments);
      if (externalBuffers && externalBuffers.length > 0) {
        for (const buf of externalBuffers) {
          pdfBuffers.push(buf);
        }
        console.log(`[/api/convert] Added ${externalBuffers.length} external document PDFs.`);
      }
    } catch (err) {
      console.error('[/api/convert] Error fetching external documents:', String(err));
    }
  }

  return pdfBuffers;
}

/**
 * Merge multiple PDF buffers into a single PDF document
 */
async function mergePDFs(pdfBuffers: Buffer[]): Promise<Buffer> {
  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < pdfBuffers.length; i++) {
    const pdfDoc = await PDFDocument.load(pdfBuffers[i]);
    const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());

    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }

    console.log(`[/api/convert] Merged PDF ${i + 1}/${pdfBuffers.length}`);
  }

  return Buffer.from(await mergedPdf.save());
}


/**
 * Try to fetch or convert external document URLs into PDF buffers.
 * Supports direct PDF links, Google Docs/Drive export URLs, Dropbox, S3 and falls back to Puppeteer rendering.
 */
async function fetchExternalDocsBuffers(docs: Array<{ url: string; type: string }>): Promise<Buffer[]> {
  const results: Buffer[] = [];

  for (const doc of docs) {
    const { url, type } = doc;
    console.log(`[/api/convert] Processing external doc (${type}): ${url}`);

    try {
      // Heuristics for known providers
      let downloadUrl: string | null = null;

      // Google Docs (document, spreadsheets, presentation)
      const gdocMatch = url.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/i);
      if (gdocMatch) {
        const kind = gdocMatch[1];
        const id = gdocMatch[2];
        if (kind === 'document') {
          downloadUrl = `https://docs.google.com/document/d/${id}/export?format=pdf`;
        } else if (kind === 'spreadsheets') {
          downloadUrl = `https://docs.google.com/spreadsheets/d/${id}/export?format=pdf`;
        } else if (kind === 'presentation') {
          downloadUrl = `https://docs.google.com/presentation/d/${id}/export/pdf`;
        }
      }

      // Google Drive share link
      if (!downloadUrl) {
        const driveMatch = url.match(/drive\.google\.com\/(file\/d|uc)\/([a-zA-Z0-9_-]+)/i) || url.match(/id=([a-zA-Z0-9_-]+)/i);
        if (driveMatch) {
          const id = driveMatch[2] || driveMatch[1];
          if (id) downloadUrl = `https://drive.google.com/uc?export=download&id=${id}`;
        }
      }

      // Dropbox: convert share links to direct download
      if (!downloadUrl && /dropbox\.com/i.test(url)) {
        if (url.includes('?')) {
          downloadUrl = url.replace(/\?dl=0/, '?dl=1');
        } else {
          downloadUrl = `${url}?dl=1`;
        }
      }

      // S3 or direct PDF
      if (!downloadUrl) {
        if (/\.s3[.-]/i.test(url) || /\.amazonaws\.com/i.test(url) || /\.pdf(\?|$)/i.test(url)) {
          downloadUrl = url;
        }
      }

      // Attempt to download as PDF via HTTP
      if (downloadUrl) {
        try {
          // First try to GET as arraybuffer and inspect headers
          let resp = await axios.get(downloadUrl, { responseType: 'arraybuffer', timeout: 30000, maxRedirects: 5, validateStatus: (s) => s < 500 });
          let contentType = (resp.headers && (resp.headers['content-type'] || '')).toLowerCase();
          const contentDisp = (resp.headers && (resp.headers['content-disposition'] || resp.headers['Content-Disposition'] || '')) as string;

          // Accept if content-type is PDF
          if (contentType.includes('application/pdf') || /\.pdf(\?|$)/i.test(downloadUrl) || /filename=.*\.pdf/i.test(contentDisp)) {
            results.push(Buffer.from(resp.data));
            console.log(`[/api/convert] Downloaded external PDF: ${downloadUrl} (${(resp.data && resp.data.byteLength) || 'unknown'} bytes)`);
            continue;
          }

          // Special handling for Google Drive's confirmation flow
          if (/drive\.google\.com/i.test(downloadUrl) && contentType.includes('text/html')) {
            try {
              const pageHtmlResp = await axios.get(downloadUrl, { responseType: 'text', timeout: 30000, maxRedirects: 5 });
              const pageHtml = pageHtmlResp.data as string;

              // Try to extract the confirm token used by Google Drive for large files
              const confirmMatch = pageHtml.match(/confirm=([0-9A-Za-z_-]+)/);
              if (confirmMatch) {
                const token = confirmMatch[1];
                const confirmedUrl = `${downloadUrl}&confirm=${token}`;
                const resp2 = await axios.get(confirmedUrl, { responseType: 'arraybuffer', timeout: 30000, maxRedirects: 5 });
                const ct2 = (resp2.headers && (resp2.headers['content-type'] || '')).toLowerCase();
                const cd2 = (resp2.headers && (resp2.headers['content-disposition'] || resp2.headers['Content-Disposition'] || '')) as string;
                if (ct2.includes('application/pdf') || /filename=.*\.pdf/i.test(cd2) || /\.pdf(\?|$)/i.test(confirmedUrl)) {
                  results.push(Buffer.from(resp2.data));
                  console.log(`[/api/convert] Downloaded external PDF after confirm: ${confirmedUrl}`);
                  continue;
                }
              }
            } catch (err) {
              console.log(`[/api/convert] Drive confirm flow failed for ${downloadUrl}: ${String(err)}`);
            }
          }

          // Accept application/octet-stream if Content-Disposition indicates a PDF filename
          if (contentType.includes('application/octet-stream') && /filename=.*\.pdf/i.test(contentDisp)) {
            results.push(Buffer.from(resp.data));
            console.log(`[/api/convert] Downloaded external PDF (octet-stream with pdf filename): ${downloadUrl}`);
            continue;
          }

          console.log(`[/api/convert] Skipping external doc (not a PDF): ${downloadUrl} (content-type: ${contentType || 'unknown'}, content-disposition: ${contentDisp || 'none'})`);
        } catch (err) {
          console.log(`[/api/convert] Direct download failed for ${downloadUrl}: ${String(err)}`);
        }
      } else {
        console.log(`[/api/convert] No direct download URL identified for ${url}; skipping.`);
      }
    } catch (err) {
      console.error(`[/api/convert] Error processing external doc ${url}:`, String(err));
    }
  }

  return results;
}

export async function POST(request: NextRequest) {
  let browser: any = null;

  try {
    const body = await request.json();
    const { url, crawlMode = 'whole-site', includeExternalDocs = false } = body;

    // Validate URL
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Invalid URL provided' }, { status: 400 });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Validate crawlMode
    if (!['single-page', 'whole-site'].includes(crawlMode)) {
      return NextResponse.json({ error: 'Invalid crawlMode. Must be "single-page" or "whole-site"' }, { status: 400 });
    }

    console.log('[/api/convert] Request received for URL:', url);
    console.log('[/api/convert] Crawl mode:', crawlMode);
    console.log('[/api/convert] Include external docs:', includeExternalDocs);

    // Launch Puppeteer browser
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    // Crawl and generate PDFs
    const options: CrawlOptions = {
      ...DEFAULT_OPTIONS,
      crawlMode,
      includeExternalDocs,
    };
    const pdfBuffers = await crawlAndGeneratePDFs(url, browser, options);

    if (pdfBuffers.length === 0) {
      throw new Error('No pages were successfully converted to PDF');
    }

    // Merge all PDFs into one
    console.log('[/api/convert] Merging PDFs...');
    const mergedPdfBuffer = await mergePDFs(pdfBuffers);

    // Convert to ArrayBuffer for streaming
    const uint8 = new Uint8Array(mergedPdfBuffer);
    const arrayBuffer = uint8.buffer.slice(uint8.byteOffset, uint8.byteOffset + uint8.byteLength);

    console.log('[/api/convert] Final merged PDF size:', uint8.byteLength, 'bytes');

    const headers = {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="website.pdf"',
      'Content-Length': String(uint8.byteLength),
    };

    return new Response(arrayBuffer, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error('PDF conversion error:', error);
    return NextResponse.json(
      { error: 'Failed to convert website to PDF', details: String(error) },
      { status: 500 }
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// OPTIONS for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
