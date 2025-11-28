// src/components/LoadingSpinner.tsx

'use client';

import React from 'react';
import clsx from 'clsx';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Processing...',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className={clsx(
          sizeClasses[size],
          'border-4 border-slate-200 border-t-primary rounded-full animate-spin'
        )}
      />
      {message && <p className="text-slate-600 font-medium">{message}</p>}
    </div>
  );
};
