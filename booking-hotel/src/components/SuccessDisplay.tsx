'use client';

import { CheckCircle, ExternalLink, Copy } from 'lucide-react';
import { Button } from '@/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Badge } from '@/components/badge';
import { useState } from 'react';

interface SuccessDisplayProps {
  title: string;
  message: string;
  transactionHash?: string;
  onClose?: () => void;
  className?: string;
}

export function SuccessDisplay({ 
  title, 
  message, 
  transactionHash, 
  onClose, 
  className = '' 
}: SuccessDisplayProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getExplorerUrl = (hash: string) => {
    // Para Anvil local, podrías usar un explorador local o simplemente mostrar el hash
    return `https://etherscan.io/tx/${hash}`;
  };

  return (
    <Card className={`border-2 border-green-200 bg-green-50 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <CardTitle className="text-lg text-green-800">{title}</CardTitle>
          </div>
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 hover:bg-green-100"
            >
              ×
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-green-800 font-medium mb-2">{message}</p>
        </div>

        {transactionHash && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-green-700">Hash de Transacción:</span>
              <Badge variant="outline" className="text-xs">
                Confirmado
              </Badge>
            </div>
            <div className="flex items-center space-x-2">
              <code className="flex-1 text-xs bg-green-100 p-2 rounded font-mono text-green-800 break-all">
                {transactionHash}
              </code>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(transactionHash)}
                className="h-8 w-8 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(getExplorerUrl(transactionHash), '_blank')}
                className="h-8 w-8 p-0"
              >
                <ExternalLink className="h-3 w-3" />
              </Button>
            </div>
            {copied && (
              <p className="text-xs text-green-600">¡Copiado al portapapeles!</p>
            )}
          </div>
        )}

        <div className="flex space-x-2">
          {transactionHash && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(getExplorerUrl(transactionHash), '_blank')}
              className="flex items-center space-x-1"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Ver en Explorer</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
