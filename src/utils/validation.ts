// src/utils/validation.ts

import { ERROR_MESSAGES } from './constants';

export const validateUrl = (url: string): { isValid: boolean; error?: string } => {
  // Check if URL is empty
  if (!url || url.trim().length === 0) {
    return { isValid: false, error: ERROR_MESSAGES.EMPTY_URL };
  }

  // Check URL length
  if (url.length > 2048) {
    return { isValid: false, error: 'URL is too long' };
  }

  try {
    // Try to construct a URL object
    const urlObj = new URL(url);

    // Check if protocol is http or https
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return { isValid: false, error: ERROR_MESSAGES.INVALID_PROTOCOL };
    }

    return { isValid: true };
  } catch {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_URL };
  }
};

export const normalizeUrl = (url: string): string => {
  let normalized = url.trim();
  
  // Add https:// if no protocol is specified
  if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
    normalized = `https://${normalized}`;
  }

  return normalized;
};
