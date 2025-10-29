import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_CONFIG, ROLES } from '@/config/contract';

interface EthersConnection {
  isConnected: boolean;
  address: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  contract: ethers.Contract | null;
  hasHotelRole: boolean;
  isLoading: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

export function useEthersConnection(): EthersConnection {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [hasHotelRole, setHasHotelRole] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verificar si MetaMask está disponible
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      // Verificar si ya hay una conexión activa
      checkConnection();
      
      // Agregar listeners para cambios de cuenta y red
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          // Usuario desconectó la cuenta
          disconnect();
        } else {
          // Usuario cambió de cuenta
          checkConnection();
        }
      };

      const handleChainChanged = (chainId: string) => {
        // Recargar la página cuando cambie la red
        window.location.reload();
      };

      // Agregar event listeners
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      // Cleanup function
      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, []);

  const checkConnection = async () => {
    try {
      if (!window.ethereum) {
        setError('MetaMask no está instalado');
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.listAccounts();
      
      if (accounts.length > 0) {
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        
        setProvider(provider);
        setSigner(signer);
        setAddress(address);
        setIsConnected(true);
        
        // Crear instancia del contrato
        const contractInstance = new ethers.Contract(
          CONTRACT_CONFIG.ADDRESS,
          CONTRACT_CONFIG.ABI,
          signer
        );
        setContract(contractInstance);
        
        // Verificar rol de hotel
        await checkHotelRole(contractInstance, address);
      }
    } catch (error) {
      console.error('Error checking connection:', error);
      setError('Error verificando conexión');
    }
  };

  const checkHotelRole = async (contractInstance: ethers.Contract, userAddress: string) => {
    try {
      const hasRole = await contractInstance.hasRole(ROLES.HOTEL_ROLE, userAddress);
      setHasHotelRole(hasRole);
    } catch (error) {
      console.error('Error checking hotel role:', error);
      setError('Error verificando rol de hotel');
    }
  };

  const connect = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!window.ethereum) {
        throw new Error('MetaMask no está instalado');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // Solicitar conexión
      await provider.send('eth_requestAccounts', []);
      
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      
      setProvider(provider);
      setSigner(signer);
      setAddress(address);
      setIsConnected(true);
      
      // Crear instancia del contrato
      const contractInstance = new ethers.Contract(
        CONTRACT_CONFIG.ADDRESS,
        CONTRACT_CONFIG.ABI,
        signer
      );
      setContract(contractInstance);
      
      // Verificar rol de hotel
      await checkHotelRole(contractInstance, address);
      
    } catch (error: any) {
      console.error('Error connecting:', error);
      setError(error.message || 'Error conectando con MetaMask');
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setIsConnected(false);
    setAddress(null);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setHasHotelRole(false);
    setError(null);
  };

  return {
    isConnected,
    address,
    provider,
    signer,
    contract,
    hasHotelRole,
    isLoading,
    error,
    connect,
    disconnect,
  };
}
