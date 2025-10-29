'use client';

import { useState } from 'react';

interface ErrorInfo {
  message: string;
  type: string;
  timestamp: Date;
}

export function useErrorHandler() {
  const [error, setError] = useState<ErrorInfo | null>(null);

  const handleError = (message: string, type: string = 'GENERAL_ERROR') => {
    console.error(`[${type}] ${message}`);
    setError({
      message,
      type,
      timestamp: new Date(),
    });
  };

  const clearError = () => {
    setError(null);
  };

  return {
    error,
    handleError,
    clearError,
  };
}
