'use client';

import { AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/button';
import { Card, CardContent } from '@/components/card';

interface ErrorDisplayProps {
  error: {
    message: string;
    type: string;
    timestamp: Date;
  };
  onClose: () => void;
}

export function ErrorDisplay({ error, onClose }: ErrorDisplayProps) {
  const getErrorTitle = (type: string) => {
    switch (type) {
      case 'CONNECTION_ERROR':
        return 'Error de Conexión';
      case 'WALLET_ERROR':
        return 'Error de Wallet';
      case 'TRANSACTION_ERROR':
        return 'Error de Transacción';
      case 'NETWORK_ERROR':
        return 'Error de Red';
      case 'PERMISSION_ERROR':
        return 'Error de Permisos';
      default:
        return 'Error';
    }
  };

  const getErrorColor = (type: string) => {
    switch (type) {
      case 'CONNECTION_ERROR':
        return 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200';
      case 'WALLET_ERROR':
        return 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-900/20 dark:text-orange-200';
      case 'TRANSACTION_ERROR':
        return 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200';
      case 'NETWORK_ERROR':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200';
      case 'PERMISSION_ERROR':
        return 'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-200';
      default:
        return 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200';
    }
  };

  return (
    <Card className={`border-l-4 border-l-red-500 ${getErrorColor(error.type)}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">
                {getErrorTitle(error.type)}
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-6 w-6 p-0 hover:bg-red-100 dark:hover:bg-red-900/30"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm mt-1">
              {error.message}
            </p>
            <p className="text-xs opacity-75 mt-1">
              {error.timestamp.toLocaleTimeString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
