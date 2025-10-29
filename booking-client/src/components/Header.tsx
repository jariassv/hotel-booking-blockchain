'use client';

import { useState } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { DatabaseSyncStatus } from '@/components/DatabaseSyncStatus';
import { Button } from '@/components/button';
import { 
  Building2, 
  Wallet, 
  Menu, 
  X, 
  User,
  LogOut,
  Settings
} from 'lucide-react';

export function Header() {
  const { isConnected, address, connectWallet, disconnectWallet, error: connectionError } = useEthersConnection();
  const { error, handleError, clearError } = useErrorHandler();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleConnect = async () => {
    try {
      await connectWallet();
    } catch (err: any) {
      handleError(err.message || 'Error al conectar wallet', 'WALLET_ERROR');
    }
  };

  const handleDisconnect = () => {
    try {
      disconnectWallet();
    } catch (err: any) {
      handleError(err.message || 'Error al desconectar wallet', 'WALLET_ERROR');
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <>
      {/* Error Display */}
      {(error || connectionError) && (
        <div className="fixed top-4 right-4 z-50 max-w-md">
          <ErrorDisplay
            error={error || { message: connectionError || 'Error de conexión', type: 'CONNECTION_ERROR', timestamp: new Date() }}
            onClose={clearError}
          />
        </div>
      )}

      {/* Header */}
      <header className="bg-white dark:bg-slate-900 shadow-lg border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Reservas de Hoteles
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Blockchain Hotel System
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#hotels" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Hoteles
              </a>
              <a href="#features" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Características
              </a>
              <a href="#about" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Acerca de
              </a>
              {isConnected && (
                <a href="/mis-reservas" className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <User className="h-4 w-4" />
                  <span>Mis Reservas</span>
                </a>
              )}
            </nav>

            {/* Database Sync Status */}
            <div className="hidden lg:flex items-center">
              <DatabaseSyncStatus />
            </div>

            {/* Wallet Connection */}
            <div className="flex items-center space-x-4">
              {isConnected ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
                    <Wallet className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">
                      {formatAddress(address!)}
                    </span>
                  </div>
                  
                  <div className="relative group">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center space-x-2"
                    >
                      <User className="h-4 w-4" />
                      <span>Mi Cuenta</span>
                    </Button>
                    
                    {/* Dropdown Menu */}
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                      <div className="p-2">
                        <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                          <Settings className="h-4 w-4" />
                          <span>Configuración</span>
                        </button>
                        <button
                          onClick={handleDisconnect}
                          className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Desconectar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={handleConnect}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Wallet className="h-4 w-4 mr-2" />
                  Conectar Wallet
                </Button>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isMenuOpen ? (
                  <X className="h-6 w-6 text-slate-600 dark:text-slate-300" />
                ) : (
                  <Menu className="h-6 w-6 text-slate-600 dark:text-slate-300" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden border-t border-slate-200 dark:border-slate-700 py-4">
              <nav className="flex flex-col space-y-4">
                <a href="#hotels" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Hoteles
                </a>
                <a href="#features" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Características
                </a>
                <a href="#about" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Acerca de
                </a>
                {isConnected && (
                  <a href="/mis-reservas" className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <User className="h-4 w-4" />
                    <span>Mis Reservas</span>
                  </a>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
