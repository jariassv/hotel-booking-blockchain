import { useState, useCallback } from 'react';

export interface ErrorInfo {
  message: string;
  code?: string;
  details?: string;
  timestamp: Date;
}

/**
 * Hook para manejar errores de manera profesional
 */
export function useErrorHandler() {
  const [error, setError] = useState<ErrorInfo | null>(null);

  const handleError = useCallback((err: any, context?: string) => {
    console.error(`Error in ${context || 'unknown context'}:`, err);

    let errorInfo: ErrorInfo;

    if (err?.message) {
      // Error de MetaMask o Web3
      if (err.message.includes('User rejected')) {
        errorInfo = {
          message: 'Transacción cancelada por el usuario',
          code: 'USER_REJECTED',
          details: 'El usuario canceló la transacción en MetaMask',
        };
      } else if (err.message.includes('insufficient funds')) {
        errorInfo = {
          message: 'Fondos insuficientes',
          code: 'INSUFFICIENT_FUNDS',
          details: 'No tienes suficiente ETH para completar la transacción',
        };
      } else if (err.message.includes('gas')) {
        errorInfo = {
          message: 'Error de gas',
          code: 'GAS_ERROR',
          details: 'Problema con el gas de la transacción. Intenta aumentar el límite de gas.',
        };
      } else if (err.message.includes('revert')) {
        errorInfo = {
          message: 'Transacción revertida',
          code: 'TRANSACTION_REVERTED',
          details: 'La transacción fue revertida por el contrato inteligente',
        };
      } else if (err.message.includes('network')) {
        errorInfo = {
          message: 'Error de red',
          code: 'NETWORK_ERROR',
          details: 'Problema de conexión con la red blockchain',
        };
      } else {
        errorInfo = {
          message: err.message,
          code: 'UNKNOWN_ERROR',
          details: 'Error desconocido',
        };
      }
    } else if (typeof err === 'string') {
      errorInfo = {
        message: err,
        code: 'STRING_ERROR',
        details: 'Error de validación',
      };
    } else {
      errorInfo = {
        message: 'Error inesperado',
        code: 'UNEXPECTED_ERROR',
        details: 'Ocurrió un error inesperado',
      };
    }

    errorInfo.timestamp = new Date();
    setError(errorInfo);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const getErrorMessage = useCallback((err: any): string => {
    if (err?.message) {
      if (err.message.includes('User rejected')) {
        return 'Transacción cancelada por el usuario';
      } else if (err.message.includes('insufficient funds')) {
        return 'Fondos insuficientes para la transacción';
      } else if (err.message.includes('gas')) {
        return 'Error de gas en la transacción';
      } else if (err.message.includes('revert')) {
        return 'La transacción fue revertida';
      } else if (err.message.includes('network')) {
        return 'Error de conexión con la red';
      }
      return err.message;
    }
    return typeof err === 'string' ? err : 'Error inesperado';
  }, []);

  return {
    error,
    handleError,
    clearError,
    getErrorMessage,
  };
}
