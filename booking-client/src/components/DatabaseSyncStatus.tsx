'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { 
  Database, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Wifi, 
  WifiOff,
  RotateCcw,
  AlertTriangle,
  X
} from 'lucide-react';
import { useDatabaseSync } from '@/hooks/useDatabaseSync';

interface DatabaseSyncStatusProps {
  showDetails?: boolean;
  className?: string;
}

export function DatabaseSyncStatus({ showDetails = false, className = '' }: DatabaseSyncStatusProps) {
  const { status, forceSync, clearError, isLoading } = useDatabaseSync();
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusIcon = () => {
    if (status.syncError) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    if (isLoading) {
      return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
    }
    if (status.isOnline) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    return <WifiOff className="h-4 w-4 text-gray-500" />;
  };

  const getStatusText = () => {
    if (status.syncError) {
      return 'Error de sincronización';
    }
    if (isLoading) {
      return 'Sincronizando...';
    }
    if (status.isOnline) {
      return 'Sincronizado';
    }
    return 'Sin conexión';
  };

  const getStatusColor = () => {
    if (status.syncError) {
      return 'bg-red-100 text-red-800';
    }
    if (isLoading) {
      return 'bg-blue-100 text-blue-800';
    }
    if (status.isOnline) {
      return 'bg-green-100 text-green-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const formatLastSync = () => {
    if (!status.lastSync) return 'Nunca';
    const now = new Date();
    const diff = now.getTime() - status.lastSync.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Hace un momento';
    if (minutes < 60) return `Hace ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Hace ${hours}h`;
    const days = Math.floor(hours / 24);
    return `Hace ${days}d`;
  };

  if (!showDetails) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        {getStatusIcon()}
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {getStatusText()}
        </span>
        {status.pendingChanges > 0 && (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
            {status.pendingChanges} cambios
          </Badge>
        )}
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-blue-600" />
            <span>Estado de Base de Datos</span>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor()}>
              {getStatusText()}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Menos' : 'Detalles'}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-4">
          {/* Estado de conexión */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {status.isOnline ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span className="text-sm font-medium">
                {status.isOnline ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
            <Badge variant={status.isOnline ? 'default' : 'destructive'}>
              {status.isOnline ? 'Online' : 'Offline'}
            </Badge>
          </div>

          {/* Última sincronización */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-slate-500" />
              <span className="text-sm">Última sincronización:</span>
            </div>
            <span className="text-sm text-slate-600 dark:text-slate-400">
              {formatLastSync()}
            </span>
          </div>

          {/* Cambios pendientes */}
          {status.pendingChanges > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Cambios pendientes:</span>
              </div>
              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                {status.pendingChanges}
              </Badge>
            </div>
          )}

          {/* Error de sincronización */}
          {status.syncError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">
                    Error de sincronización
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                    {status.syncError}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearError}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="flex space-x-2 pt-2 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={forceSync}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
                  Sincronizando...
                </>
              ) : (
                <>
                  <RotateCcw className="h-3 w-3 mr-2" />
                  Sincronizar Ahora
                </>
              )}
            </Button>
            
            {status.syncError && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearError}
                className="text-red-600 hover:text-red-700"
              >
                <X className="h-3 w-3 mr-2" />
                Limpiar Error
              </Button>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
