// src/types/index.ts

export interface ConversionResponse {
  success: boolean;
  message: string;
  pdfUrl?: string;
  error?: string;
}

export interface ConversionRequest {
  url: string;
  crawlMode?: 'single-page' | 'whole-site';
  includeExternalDocs?: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthContext {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
