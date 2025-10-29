'use client';

import { useState } from 'react';
import { ethers } from 'ethers';
import { useEthersConnection } from './useEthersConnection';
import { CONTRACT_CONFIG } from '@/config/contract';

export function useReservation() {
  const { provider, signer, isConnected, address } = useEthersConnection();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reserveToken = async (tokenId: number, price: string) => {
    if (!signer || !isConnected) {
      throw new Error('Wallet no conectada. Por favor, conecta tu wallet primero.');
    }

    if (!address) {
      throw new Error('Dirección de wallet no disponible');
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Crear instancia del contrato
      const contract = new ethers.Contract(
        CONTRACT_CONFIG.ADDRESS,
        CONTRACT_CONFIG.ABI,
        signer
      );

      // Verificar que el token existe y está disponible
      const tokenDetails = await contract.getTokenDetails(tokenId);

      // El estado 0 significa "Disponible", cualquier otro estado significa "No disponible"
      if (Number(tokenDetails.status) !== 0) {
        throw new Error(`El token no está disponible para reserva. Estado actual: ${tokenDetails.status}`);
      }

      // Convertir precio a wei
      const priceInWei = ethers.parseEther(price);

      // Ejecutar la transacción de reserva
      const tx = await contract.bookToken(tokenId, { value: priceInWei });
      
      // Esperar confirmación
      const receipt = await tx.wait();

      // Verificar que el token fue transferido
      const newOwner = await contract.ownerOf(tokenId);

      if (newOwner.toLowerCase() !== address.toLowerCase()) {
        throw new Error('Error: El token no fue transferido correctamente');
      }
      return {
        success: true,
        transactionHash: tx.hash,
        tokenId,
        newOwner
      };

    } catch (err: any) {
      console.error('❌ Error en la reserva:', err);
      
      let errorMessage = 'Error desconocido al procesar la reserva';
      
      if (err.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'Fondos insuficientes para completar la reserva';
      } else if (err.code === 'USER_REJECTED') {
        errorMessage = 'Transacción cancelada por el usuario';
      } else if (err.code === 'CALL_EXCEPTION') {
        // Error específico del contrato
        if (err.data === '0x30cd7471') {
          errorMessage = 'Error: El token no puede ser reservado por este usuario. El contrato tiene una lógica incorrecta.';
        } else if (err.data === '0x57130eaf') {
          errorMessage = 'Error: No se puede transferir el token. El token puede estar en un estado que previene la transferencia.';
        } else {
          errorMessage = 'Error en el contrato inteligente. Verifica que el token esté disponible.';
        }
      } else if (err.message.includes('revert')) {
        errorMessage = 'El token no está disponible o ya fue reservado';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const checkTokenAvailability = async (tokenId: number) => {
    if (!provider) {
      throw new Error('Provider no disponible');
    }

    try {
      const contract = new ethers.Contract(
        CONTRACT_CONFIG.ADDRESS,
        CONTRACT_CONFIG.ABI,
        provider
      );

      const tokenDetails = await contract.getTokenDetails(tokenId);
      return {
        exists: true,
        status: Number(tokenDetails.status),
        owner: tokenDetails.payer,
        isAvailable: Number(tokenDetails.status) === 0
      };
    } catch (err: any) {
      console.error('Error verificando disponibilidad:', err);
      return {
        exists: false,
        status: -1,
        owner: null,
        isAvailable: false
      };
    }
  };

  const getTokenDetails = async (tokenId: number) => {
    if (!provider) {
      throw new Error('Provider no disponible');
    }

    try {
      const contract = new ethers.Contract(
        CONTRACT_CONFIG.ADDRESS,
        CONTRACT_CONFIG.ABI,
        provider
      );

      const details = await contract.getTokenDetails(tokenId);
      return {
        tokenId,
        hotel: details.hotel,
        roomId: Number(details.roomId),
        roomType: Number(details.roomType),
        startDate: Number(details.startDate),
        endDate: Number(details.endDate),
        status: Number(details.status),
        price: ethers.formatEther(details.price),
        payer: details.payer
      };
    } catch (err: any) {
      console.error('Error obteniendo detalles del token:', err);
      throw new Error('No se pudieron obtener los detalles del token');
    }
  };

  return {
    reserveToken,
    checkTokenAvailability,
    getTokenDetails,
    isProcessing,
    error,
    isConnected,
    userAddress: address
  };
}
