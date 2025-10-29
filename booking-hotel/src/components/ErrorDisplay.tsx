'use client';

import { AlertCircle, X, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Badge } from '@/components/badge';
import { ErrorInfo } from '@/hooks/useErrorHandler';

interface ErrorDisplayProps {
  error: ErrorInfo | null;
  onClear: () => void;
  onRetry?: () => void;
  className?: string;
}

export function ErrorDisplay({ error, onClear, onRetry, className = '' }: ErrorDisplayProps) {
  if (!error) return null;

  const getErrorColor = (code?: string) => {
    switch (code) {
      case 'USER_REJECTED':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'INSUFFICIENT_FUNDS':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'GAS_ERROR':
        return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'NETWORK_ERROR':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-red-50 border-red-200 text-red-800';
    }
  };

  const getErrorIcon = (code?: string) => {
    switch (code) {
      case 'USER_REJECTED':
        return '⚠️';
      case 'INSUFFICIENT_FUNDS':
        return '💰';
      case 'GAS_ERROR':
        return '⛽';
      case 'NETWORK_ERROR':
        return '🌐';
      default:
        return '❌';
    }
  };

  const getErrorTitle = (code?: string) => {
    switch (code) {
      case 'USER_REJECTED':
        return 'Transacción Cancelada';
      case 'INSUFFICIENT_FUNDS':
        return 'Fondos Insuficientes';
      case 'GAS_ERROR':
        return 'Error de Gas';
      case 'NETWORK_ERROR':
        return 'Error de Red';
      case 'TRANSACTION_REVERTED':
        return 'Transacción Revertida';
      default:
        return 'Error';
    }
  };

  return (
    <Card className={`border-2 ${getErrorColor(error.code)} ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getErrorIcon(error.code)}</span>
            <CardTitle className="text-lg">{getErrorTitle(error.code)}</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            {error.code && (
              <Badge variant="outline" className="text-xs">
                {error.code}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="h-8 w-8 p-0 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-medium mb-2">{error.message}</p>
          {error.details && (
            <p className="text-sm opacity-80">{error.details}</p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs opacity-70">
          <span>Error ocurrido: {error.timestamp.toLocaleTimeString()}</span>
          {error.code && (
            <span className="font-mono">#{error.code}</span>
          )}
        </div>

        <div className="flex space-x-2">
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="flex items-center space-x-1"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reintentar</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open('https://metamask.io/support/', '_blank')}
            className="flex items-center space-x-1"
          >
            <ExternalLink className="h-3 w-3" />
            <span>Soporte</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
