'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useEthersConnection } from './useEthersConnection';
import { CONTRACT_CONFIG } from '@/config/contract';

export function useCheckIn() {
  const { provider, signer, isConnected, address } = useEthersConnection();
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (provider && signer && isConnected) {
      try {
        const contractInstance = new ethers.Contract(
          CONTRACT_CONFIG.ADDRESS,
          CONTRACT_CONFIG.ABI,
          signer
        );
        setContract(contractInstance);
        setError(null);
      } catch (err: any) {
        console.error('Error creating contract instance in useCheckIn:', err);
        setError(`Error al conectar con el contrato: ${err.message}`);
      }
    } else {
      setContract(null);
    }
  }, [provider, signer, isConnected]);

  const checkIn = async (tokenId: number) => {
    if (!contract) {
      setError('Contrato no inicializado. Asegúrate de que tu wallet esté conectada.');
      throw new Error('Contrato no inicializado.');
    }
    if (!address) {
      setError('Wallet no conectada. Por favor, conecta tu wallet para hacer check-in.');
      throw new Error('Wallet no conectada.');
    }

    setIsProcessing(true);
    setError(null);

    try {
      console.log('🚪 Iniciando check-in para token:', tokenId);

      // Ejecutar la transacción de check-in
      const tx = await contract.checkIn(tokenId);
      
      console.log('📝 Transacción de check-in enviada:', tx.hash);
      console.log('⏳ Esperando confirmación...');

      // Esperar confirmación
      const receipt = await tx.wait();
      console.log('✅ Check-in confirmado:', receipt);

      return {
        success: true,
        transactionHash: tx.hash,
        tokenId
      };
    } catch (err: any) {
      console.error('❌ Error durante check-in:', err);
      setIsProcessing(false);
      
      let errorMessage = 'Error al hacer check-in.';
      if (err.code === 'ACTION_REJECTED') {
        errorMessage = 'Transacción rechazada por el usuario.';
      } else if (err.reason) {
        errorMessage = `Error en la blockchain: ${err.reason}`;
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const checkOut = async (tokenId: number) => {
    if (!contract) {
      setError('Contrato no inicializado. Asegúrate de que tu wallet esté conectada.');
      throw new Error('Contrato no inicializado.');
    }
    if (!address) {
      setError('Wallet no conectada. Por favor, conecta tu wallet para hacer check-out.');
      throw new Error('Wallet no conectada.');
    }

    setIsProcessing(true);
    setError(null);

    try {
      console.log('🚪 Iniciando check-out para token:', tokenId);

      // Ejecutar la transacción de check-out
      const tx = await contract.checkOut(tokenId);
      
      console.log('📝 Transacción de check-out enviada:', tx.hash);
      console.log('⏳ Esperando confirmación...');

      // Esperar confirmación
      const receipt = await tx.wait();
      console.log('✅ Check-out confirmado:', receipt);

      return {
        success: true,
        transactionHash: tx.hash,
        tokenId
      };
    } catch (err: any) {
      console.error('❌ Error durante check-out:', err);
      setIsProcessing(false);
      
      let errorMessage = 'Error al hacer check-out.';
      if (err.code === 'ACTION_REJECTED') {
        errorMessage = 'Transacción rechazada por el usuario.';
      } else if (err.reason) {
        errorMessage = `Error en la blockchain: ${err.reason}`;
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelReservation = async (tokenId: number) => {
    if (!contract) {
      setError('Contrato no inicializado. Asegúrate de que tu wallet esté conectada.');
      throw new Error('Contrato no inicializado.');
    }
    if (!address) {
      setError('Wallet no conectada. Por favor, conecta tu wallet para cancelar.');
      throw new Error('Wallet no conectada.');
    }

    setIsProcessing(true);
    setError(null);

    try {
      console.log('❌ Iniciando cancelación para token:', tokenId);

      // Ejecutar la transacción de cancelación
      const tx = await contract.cancelReservation(tokenId);
      
      console.log('📝 Transacción de cancelación enviada:', tx.hash);
      console.log('⏳ Esperando confirmación...');

      // Esperar confirmación
      const receipt = await tx.wait();
      console.log('✅ Cancelación confirmada:', receipt);

      return {
        success: true,
        transactionHash: tx.hash,
        tokenId
      };
    } catch (err: any) {
      console.error('❌ Error durante cancelación:', err);
      setIsProcessing(false);
      
      let errorMessage = 'Error al cancelar la reserva.';
      if (err.code === 'ACTION_REJECTED') {
        errorMessage = 'Transacción rechazada por el usuario.';
      } else if (err.reason) {
        errorMessage = `Error en la blockchain: ${err.reason}`;
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    checkIn,
    checkOut,
    cancelReservation,
    isProcessing,
    error,
    isConnected,
    userAddress: address
  };
}
