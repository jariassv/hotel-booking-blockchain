'use client';

import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, Signer } from 'ethers';

interface EthersConnection {
  provider: BrowserProvider | null;
  signer: Signer | null;
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

export function useEthersConnection(): EthersConnection {
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<Signer | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAddress(null);
    setChainId(null);
    setIsConnected(false);
    setError(null);
  }, []);

  const connectWallet = useCallback(async () => {
    setError(null);
    if (typeof window.ethereum !== 'undefined') {
      try {
        setIsLoading(true);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const newProvider = new BrowserProvider(window.ethereum);
        const newSigner = await newProvider.getSigner();
        const newAddress = await newSigner.getAddress();
        const network = await newProvider.getNetwork();
        const newChainId = Number(network.chainId);

        setProvider(newProvider);
        setSigner(newSigner);
        setAddress(newAddress);
        setChainId(newChainId);
        setIsConnected(true);
      } catch (err: any) {
        console.error('Error connecting to MetaMask:', err);
        setError(err.message || 'Failed to connect to MetaMask.');
        resetState();
      } finally {
        setIsLoading(false);
      }
    } else {
      setError('MetaMask no está instalado. Por favor, instala MetaMask para usar esta aplicación.');
      setIsLoading(false);
    }
  }, [resetState]);

  const disconnectWallet = useCallback(() => {
    resetState();
    console.log('Wallet desconectada.');
  }, [resetState]);

  useEffect(() => {
    const initConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const newProvider = new BrowserProvider(window.ethereum);
          const accounts = await newProvider.listAccounts();
          if (accounts.length > 0) {
            const newSigner = await newProvider.getSigner();
            const newAddress = await newSigner.getAddress();
            const network = await newProvider.getNetwork();
            const newChainId = Number(network.chainId);

            setProvider(newProvider);
            setSigner(newSigner);
            setAddress(newAddress);
            setChainId(newChainId);
            setIsConnected(true);
          }
        } catch (err) {
          console.error('Error initializing MetaMask connection:', err);
          setError('Error al inicializar la conexión con MetaMask.');
        } finally {
          setIsLoading(false);
        }

        // Event listeners
        window.ethereum.on('accountsChanged', (accounts: string[]) => {
          if (accounts.length > 0) {
            connectWallet(); // Reconnect to update state with new account
          } else {
            disconnectWallet();
          }
        });

        window.ethereum.on('chainChanged', (newChainId: string) => {
          setChainId(Number(newChainId));
          // Optionally, prompt user to reconnect or refresh if chain changes
          console.log('Chain changed to:', Number(newChainId));
          // For simplicity, we'll just update chainId, but a full app might require more
        });

        window.ethereum.on('disconnect', (error: any) => {
          console.log('MetaMask desconectado:', error);
          disconnectWallet();
        });

      } else {
        setError('MetaMask no está instalado. Por favor, instala MetaMask para usar esta aplicación.');
        setIsLoading(false);
      }
    };

    initConnection();

    return () => {
      if (typeof window.ethereum !== 'undefined') {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
        window.ethereum.removeAllListeners('disconnect');
      }
    };
  }, [connectWallet, disconnectWallet]);

  return {
    provider,
    signer,
    address,
    chainId,
    isConnected,
    isLoading,
    error,
    connectWallet,
    disconnectWallet,
  };
}
