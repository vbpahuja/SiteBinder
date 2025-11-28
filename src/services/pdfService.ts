// src/services/pdfService.ts

import axios, { AxiosError } from 'axios';
import { ConversionRequest } from '@/types';
import { API_ENDPOINTS, APP_CONFIG, ERROR_MESSAGES } from '@/utils/constants';

class PdfService {
  private baseURL = APP_CONFIG.API_BASE_URL;

  async convertUrlToPdf(
    url: string,
    options?: { crawlMode?: 'single-page' | 'whole-site'; includeExternalDocs?: boolean }
  ): Promise<{ blob: Blob; filename: string }> {
    try {
      const response = await axios.post(
        `${this.baseURL}${API_ENDPOINTS.CONVERT}`,
        {
          url,
          crawlMode: options?.crawlMode || 'whole-site',
          includeExternalDocs: options?.includeExternalDocs || false,
        } as ConversionRequest,
        {
          // Use arraybuffer so we get raw bytes (safer for PDFs)
          responseType: 'arraybuffer',
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 180000, // 180 second timeout to allow longer crawls/merges
        }
      );

      // Validate response Content-Type to ensure we received PDF bytes
      const contentType = (response.headers && (response.headers['content-type'] || response.headers['Content-Type'])) || '';

      if (!contentType.toLowerCase().includes('application/pdf')) {
        // Try to decode body to JSON to get a meaningful error
        try {
          const text = new TextDecoder().decode(response.data as ArrayBuffer);
          const parsed = JSON.parse(text);
          const msg = parsed?.error || parsed?.message || JSON.stringify(parsed);
          throw new Error(`Conversion failed: ${msg}`);
        } catch (e) {
          throw new Error('Conversion failed: server did not return a PDF');
        }
      }

      // Build a Blob from the raw ArrayBuffer with correct mime type
      const pdfBlob = new Blob([response.data as ArrayBuffer], { type: 'application/pdf' });

      // Extract filename from URL or use default
      const filename = this.generateFilename(url);

      return {
        blob: pdfBlob,
        filename,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private generateFilename(url: string): string {
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.replace('www.', '');
      const timestamp = new Date().toISOString().split('T')[0];
      return `${domain}-${timestamp}.pdf`;
    } catch {
      return `website-${Date.now()}.pdf`;
    }
  }

  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (!axiosError.response) {
        // Include the underlying axios message to aid debugging (still user-friendly)
        const msg = axiosError.message ? ` ${axiosError.message}` : '';
        return new Error(`${ERROR_MESSAGES.NETWORK_ERROR}${msg}`);
      }

      if (axiosError.code === 'ECONNABORTED') {
        return new Error(ERROR_MESSAGES.TIMEOUT);
      }

      const status = axiosError.response?.status;
      if (status === 400) {
        return new Error('Invalid URL provided');
      }

      if (status === 500) {
        return new Error(ERROR_MESSAGES.CONVERSION_FAILED);
      }

      return new Error(ERROR_MESSAGES.CONVERSION_FAILED);
    }

    return new Error(ERROR_MESSAGES.CONVERSION_FAILED);
  }
}

export const pdfService = new PdfService();
