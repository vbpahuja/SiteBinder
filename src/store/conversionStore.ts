// src/store/conversionStore.ts

import { create } from 'zustand';

interface ConversionState {
  isLoading: boolean;
  error: string | null;
  pdfBlob: Blob | null;
  filename: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPdf: (blob: Blob, filename: string) => void;
  reset: () => void;
}

export const useConversionStore = create<ConversionState>((set) => ({
  isLoading: false,
  error: null,
  pdfBlob: null,
  filename: null,
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setPdf: (blob, filename) => set({ pdfBlob: blob, filename, error: null }),
  reset: () => set({ isLoading: false, error: null, pdfBlob: null, filename: null }),
}));
