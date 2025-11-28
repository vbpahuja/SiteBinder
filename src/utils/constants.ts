// src/utils/constants.ts

export const APP_CONFIG = {
  NAME: process.env.NEXT_PUBLIC_APP_NAME || 'SiteBinder',
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000',
  MAX_URL_LENGTH: parseInt(process.env.NEXT_PUBLIC_MAX_URL_LENGTH || '2048', 10),
};

export const API_ENDPOINTS = {
  CONVERT: '/api/convert',
};

export const ERROR_MESSAGES = {
  INVALID_URL: 'Please enter a valid URL',
  INVALID_PROTOCOL: 'URL must start with http:// or https://',
  CONVERSION_FAILED: 'Failed to convert website to PDF. Please try again.',
  EMPTY_URL: 'Please enter a URL',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  TIMEOUT: 'Request timed out. Please try again.',
};

export const SUCCESS_MESSAGES = {
  CONVERSION_STARTED: 'Converting website to PDF...',
  CONVERSION_COMPLETE: 'PDF ready for download!',
};
