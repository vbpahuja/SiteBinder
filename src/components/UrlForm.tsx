// src/components/UrlForm.tsx

'use client';

import React, { useState } from 'react';
import { validateUrl, normalizeUrl } from '@/utils/validation';
import clsx from 'clsx';

interface UrlFormProps {
  onSubmit: (url: string, options?: { crawlMode?: 'single-page' | 'whole-site'; includeExternalDocs?: boolean }) => void;
  isLoading: boolean;
}

export const UrlForm: React.FC<UrlFormProps> = ({ onSubmit, isLoading }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [crawlMode, setCrawlMode] = useState<'single-page' | 'whole-site'>('whole-site');
  const [includeExternalDocs, setIncludeExternalDocs] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = validateUrl(url);
    if (!validation.isValid) {
      setError(validation.error || 'Invalid URL');
      return;
    }

    const normalizedUrl = normalizeUrl(url);
    onSubmit(normalizedUrl, { crawlMode, includeExternalDocs });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    if (error) setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="url" className="text-sm font-semibold text-slate-700">
            Website URL
          </label>
          <div className="flex gap-2">
            <input
              id="url"
              type="text"
              value={url}
              onChange={handleChange}
              placeholder="https://example.com"
              disabled={isLoading}
              className={clsx(
                'flex-1 px-4 py-3 border-2 border-slate-300 rounded-lg',
                'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20',
                'disabled:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-500',
                'transition-colors',
                error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
              )}
            />
            <button
              type="submit"
              disabled={isLoading}
              className={clsx(
                'px-8 py-3 bg-primary text-white font-semibold rounded-lg',
                'hover:bg-blue-600 active:bg-blue-700',
                'disabled:bg-slate-400 disabled:cursor-not-allowed',
                'transition-colors duration-200',
                'flex items-center gap-2'
              )}
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Converting...
                </>
              ) : (
                'Convert to PDF'
              )}
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        {/* Crawl Mode Options */}
        <div className="flex flex-col gap-3 pt-4 border-t border-slate-200">
          <p className="text-sm font-semibold text-slate-700">Conversion Options</p>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-600">Crawl Mode</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="crawlMode"
                  value="whole-site"
                  checked={crawlMode === 'whole-site'}
                  onChange={(e) => setCrawlMode(e.target.value as 'whole-site')}
                  disabled={isLoading}
                  className="w-4 h-4"
                />
                <span className="text-sm text-slate-700">Whole Site (Crawl all pages)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="crawlMode"
                  value="single-page"
                  checked={crawlMode === 'single-page'}
                  onChange={(e) => setCrawlMode(e.target.value as 'single-page')}
                  disabled={isLoading}
                  className="w-4 h-4"
                />
                <span className="text-sm text-slate-700">Single Page Only</span>
              </label>
            </div>
          </div>

          {/* External Documents Option */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeExternalDocs}
              onChange={(e) => setIncludeExternalDocs(e.target.checked)}
              disabled={isLoading}
              className="w-4 h-4"
            />
            <span className="text-sm text-slate-700">Include cloud documents (Google Docs, S3, etc.)</span>
          </label>
        </div>
      </div>
    </form>
  );
};
