'use client';

import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, Contract } from 'ethers';
import { CONTRACT_CONFIG, ADMIN_ROLE } from '@/config/contract';

interface AdminRoleHook {
  isAdmin: boolean;
  isLoading: boolean;
  error: string | null;
  checkAdminRole: (address: string) => Promise<void>;
}

export function useAdminRoleFallback(
  provider: BrowserProvider | null,
  address: string | null
): AdminRoleHook {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAdminRole = useCallback(async (userAddress: string) => {
    if (!provider || !userAddress) {
      setIsAdmin(false);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const contract = new Contract(
        CONTRACT_CONFIG.ADDRESS,
        CONTRACT_CONFIG.ABI,
        provider
      );

      const hasRole = await contract.hasRole(ADMIN_ROLE, userAddress);
      setIsAdmin(hasRole);
    } catch (err: any) {
      console.error('Error checking admin role:', err);
      setError(err.message || 'Error al verificar rol de administrador');
      setIsAdmin(false);
    } finally {
      setIsLoading(false);
    }
  }, [provider]);

  useEffect(() => {
    if (address && provider) {
      checkAdminRole(address);
    } else {
      setIsAdmin(false);
      setIsLoading(false);
    }
  }, [address, provider, checkAdminRole]);

  return {
    isAdmin,
    isLoading,
    error,
    checkAdminRole,
  };
}

