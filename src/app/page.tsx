// src/app/page.tsx

'use client';

import React from 'react';
import { UrlForm } from '@/components/UrlForm';
import { PdfDownloader } from '@/components/PdfDownloader';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useConversionStore } from '@/store/conversionStore';
import { pdfService } from '@/services/pdfService';
import { ERROR_MESSAGES } from '@/utils/constants';

export default function Home() {
  const { isLoading, error, pdfBlob, filename, setLoading, setError, setPdf, reset } =
    useConversionStore();

  const handleConvert = async (
    url: string,
    options?: { crawlMode?: 'single-page' | 'whole-site'; includeExternalDocs?: boolean }
  ) => {
    setLoading(true);
    setError(null);

    try {
      const { blob, filename: generatedFilename } = await pdfService.convertUrlToPdf(url, options);
      setPdf(blob, generatedFilename);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : ERROR_MESSAGES.CONVERSION_FAILED;
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    reset();
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            SiteBinder
          </h1>
          <p className="text-lg text-slate-600">
            Convert any website to a PDF file with a single click
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {!pdfBlob ? (
            <>
              {/* URL Form */}
              <div className="flex justify-center">
                <UrlForm onSubmit={handleConvert} isLoading={isLoading} />
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="flex justify-center">
                  <LoadingSpinner message="Converting website to PDF..." />
                </div>
              )}

              {/* Error State */}
              {error && !isLoading && (
                <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                  <p className="text-red-800 font-semibold">Error</p>
                  <p className="text-red-600 text-sm mt-1">{error}</p>
                </div>
              )}
            </>
          ) : (
            <>
              {/* PDF Downloaded State */}
              <div className="space-y-6">
                <PdfDownloader blob={pdfBlob} filename={filename!} />
                <button
                  onClick={handleReset}
                  className="w-full px-6 py-3 bg-slate-600 text-white font-semibold rounded-lg
                    hover:bg-slate-700 active:bg-slate-800
                    transition-colors duration-200"
                >
                  Convert Another Website
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-slate-500 text-sm">
          <p>© 2025 SiteBinder. Built with Next.js and React.</p>
        </div>
      </div>
    </main>
  );
}
