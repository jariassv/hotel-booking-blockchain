'use client';

import { ReactNode } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { useAdminRoleFallback } from '@/hooks/useAdminRoleFallback';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Shield } from 'lucide-react';

interface AdminGuardSimpleProps {
  children: ReactNode;
}

export function AdminGuardSimple({ children }: AdminGuardSimpleProps) {
  const { isConnected, address, isLoading: isConnecting, connectWallet, provider } = useEthersConnection();
  const { isAdmin, isLoading: isCheckingRole } = useAdminRoleFallback(
    provider,
    address
  );

  if (isConnecting || isCheckingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Acceso Requerido
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Por favor conecta tu wallet para acceder al panel de administración.
            </p>
            <Button onClick={connectWallet} className="w-full">
              Conectar Wallet
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Acceso Denegado
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Tu wallet no tiene permisos de administrador. Por favor, contacta al administrador del sistema.
            </p>
            <p className="text-sm text-gray-500">
              Dirección conectada: <code className="bg-gray-100 px-2 py-1 rounded">{address}</code>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

