import { useState, useEffect } from 'react';
import { ethers, parseEther, formatEther } from 'ethers';
import { useEthersConnection } from './useEthersConnection';

interface TokenDetails {
  tokenId: number;
  roomId: number;
  roomType: number;
  startDate: number;
  endDate: number;
  status: number;
  price: number;
  payer: string;
}

interface HotelContract {
  tokens: TokenDetails[];
  isLoading: boolean;
  error: string | null;
  mintRoomToken: (
    roomId: number,
    roomType: number,
    startDate: number,
    endDate: number,
    pricePerDay: number
  ) => Promise<{ success: boolean; tokenIds?: number[]; error?: string }>;
  refetch: () => Promise<void>;
}

export function useHotelContract(): HotelContract {
  const { contract, address, isConnected } = useEthersConnection();
  const [tokens, setTokens] = useState<TokenDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTokens = async () => {
    if (!contract || !address || !isConnected) {
      setTokens([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Buscar tokens existentes probando IDs desde 1 hasta un límite razonable
      const mockTokens: TokenDetails[] = [];
      const maxTokensToCheck = 50; // Límite razonable para buscar
      
      for (let i = 1; i <= maxTokensToCheck; i++) {
        try {
          const tokenDetails = await contract.getTokenDetails(i);
          
          // Verificar si el token pertenece al hotel actual
          if (tokenDetails.hotel.toLowerCase() === address.toLowerCase()) {
            mockTokens.push({
              tokenId: i,
              roomId: Number(tokenDetails.roomId),
              roomType: Number(tokenDetails.roomType),
              startDate: Number(tokenDetails.startDate),
              endDate: Number(tokenDetails.endDate),
              status: Number(tokenDetails.status),
              price: parseFloat(formatEther(tokenDetails.price)),
              payer: tokenDetails.payer,
            });
          }
        } catch (error) {
          // Token no existe o no es accesible, continuar con el siguiente
          continue;
        }
      }

      setTokens(mockTokens);
      console.log(`✅ Encontrados ${mockTokens.length} tokens para el hotel`);
      
    } catch (error: any) {
      console.error('Error fetching tokens:', error);
      setError(error.message || 'Error obteniendo tokens');
    } finally {
      setIsLoading(false);
    }
  };

  const mintRoomToken = async (
    roomId: number,
    roomType: number,
    startDate: number,
    endDate: number,
    pricePerDay: number
  ) => {
    if (!contract) {
      return { success: false, error: 'Contrato no disponible' };
    }

    try {
      setIsLoading(true);
      setError(null);

      // Calcular fechas en timestamp
      const startTimestamp = Math.floor(new Date(startDate).getTime() / 1000);
      const endTimestamp = Math.floor(new Date(endDate).getTime() / 1000);
      
      // Validaciones antes de enviar al contrato
      const currentTimestamp = Math.floor(Date.now() / 1000);
      
      if (startTimestamp < currentTimestamp) {
        throw new Error('La fecha de inicio debe ser en el futuro');
      }
      
      if (endTimestamp <= startTimestamp) {
        throw new Error('La fecha de fin debe ser después de la fecha de inicio');
      }
      
      const numberOfDays = Math.floor((endTimestamp - startTimestamp) / (24 * 60 * 60));
      if (numberOfDays === 0) {
        throw new Error('Debe haber al menos un día de diferencia entre las fechas');
      }
      
      // Convertir precio a wei
      const priceInWei = parseEther(pricePerDay.toString());
      
      console.log('🔍 Validaciones de fecha:');
      console.log(`   Fecha actual: ${currentTimestamp} (${new Date(currentTimestamp * 1000).toISOString()})`);
      console.log(`   Start Date: ${startTimestamp} (${new Date(startTimestamp * 1000).toISOString()})`);
      console.log(`   End Date: ${endTimestamp} (${new Date(endTimestamp * 1000).toISOString()})`);
      console.log(`   Número de días: ${numberOfDays}`);
      console.log(`   Precio por día: ${ethers.formatEther(priceInWei)} ETH`);

      // Llamar al contrato
      const tx = await contract.mintRoomToken(
        roomId,
        roomType,
        startTimestamp,
        endTimestamp,
        priceInWei
      );

      // Esperar confirmación
      const receipt = await tx.wait();
      
      // Refetch tokens después de un pequeño delay para asegurar que la transacción se procese
      setTimeout(async () => {
        await fetchTokens();
      }, 1000);

      return { success: true, tokenIds: [receipt.logs.length] };
    } catch (error: any) {
      console.error('Error minting token:', error);
      const errorMessage = error.message || 'Error creando token';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected && contract) {
      fetchTokens();
    }
  }, [isConnected, contract, address]);

  return {
    tokens,
    isLoading,
    error,
    mintRoomToken,
    refetch: fetchTokens,
  };
}
