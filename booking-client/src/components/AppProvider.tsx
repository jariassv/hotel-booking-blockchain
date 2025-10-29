'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useToast, ToastContainer } from '@/components/Toast';
import { useDatabaseSync } from '@/hooks/useDatabaseSync';
import { useEthersConnection } from '@/hooks/useEthersConnection';

interface AppContextType {
  // Toast functions
  toast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
    warning: (title: string, message?: string) => void;
    info: (title: string, message?: string) => void;
  };
  
  // Database sync
  database: {
    hotels: any[];
    isLoading: boolean;
    error: string | null;
    forceSync: () => void;
    clearError: () => void;
  };
  
  // Wallet connection
  wallet: {
    isConnected: boolean;
    address: string | null;
    connect: () => Promise<void>;
    disconnect: () => void;
    error: string | null;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const toast = useToast();
  const database = useDatabaseSync();
  const wallet = useEthersConnection();

  const contextValue: AppContextType = {
    toast: {
      success: toast.success,
      error: toast.error,
      warning: toast.warning,
      info: toast.info,
    },
    database: {
      hotels: database.hotels,
      isLoading: database.isLoading,
      error: database.error,
      forceSync: database.forceSync,
      clearError: database.clearError,
    },
    wallet: {
      isConnected: wallet.isConnected,
      address: wallet.address,
      connect: wallet.connectWallet,
      disconnect: wallet.disconnectWallet,
      error: wallet.error,
    },
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
      <ToastContainer toasts={toast.toasts} />
    </AppContext.Provider>
  );
}
