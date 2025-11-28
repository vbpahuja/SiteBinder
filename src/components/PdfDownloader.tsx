// src/components/PdfDownloader.tsx

'use client';

import React from 'react';
import clsx from 'clsx';

interface PdfDownloaderProps {
  blob: Blob;
  filename: string;
}

export const PdfDownloader: React.FC<PdfDownloaderProps> = ({ blob, filename }) => {
  const handleDownload = () => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-green-50 border-2 border-green-200 rounded-lg">
      <div className="text-center">
        <p className="text-green-800 font-semibold text-lg">PDF Ready!</p>
        <p className="text-green-600 text-sm mt-1">{filename}</p>
      </div>
      <button
        onClick={handleDownload}
        className={clsx(
          'px-6 py-2 bg-green-600 text-white font-semibold rounded-lg',
          'hover:bg-green-700 active:bg-green-800',
          'transition-colors duration-200',
          'flex items-center gap-2'
        )}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        Download PDF
      </button>
    </div>
  );
};
