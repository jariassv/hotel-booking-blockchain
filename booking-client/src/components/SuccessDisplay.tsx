'use client';

import { CheckCircle, X } from 'lucide-react';
import { Button } from '@/components/button';
import { Card, CardContent } from '@/components/card';

interface SuccessDisplayProps {
  message: string;
  onClose: () => void;
}

export function SuccessDisplay({ message, onClose }: SuccessDisplayProps) {
  return (
    <Card className="border-l-4 border-l-green-500 border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-200">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">
                ¡Éxito!
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-6 w-6 p-0 hover:bg-green-100 dark:hover:bg-green-900/30"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm mt-1">
              {message}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
