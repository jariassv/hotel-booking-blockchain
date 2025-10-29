'use client';

import { useState, useRef } from 'react';
import { useEthersConnection } from './useEthersConnection';
import { useHotelContract } from './useHotelContract';
import { useHotels } from './useHotels';

export function useUserTokensSimple() {
  const { isConnected, address } = useEthersConnection();
  const { getTokenDetails } = useHotelContract();
  const { hotels } = useHotels();
  const [userTokens, setUserTokens] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);

  const loadUserTokens = async () => {
    console.log('🔄 Cargando tokens del usuario...', { isConnected, address });
    
    // Si no hay wallet conectada, limpiar tokens
    if (!isConnected || !address) {
      console.log('❌ No hay wallet conectada');
      setUserTokens([]);
      return;
    }

    // Evitar múltiples cargas simultáneas
    if (loadingRef.current) {
      console.log('⏳ Ya hay una carga en progreso...');
      return;
    }

    loadingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      // Obtener todos los tokens del usuario
      const tokens = [];
      console.log('🔍 Buscando tokens del usuario...');
      
      // Buscar en un rango más amplio para cubrir más tokens
      // y manejar los errores de manera más elegante
      for (let tokenId = 1; tokenId <= 20; tokenId++) {
        try {
          console.log(`🔍 Verificando token ${tokenId}...`);
          
          // Intentar obtener los detalles del token
          const tokenDetails = await getTokenDetails(tokenId);
          
          // Verificar si el token pertenece al usuario
          if (tokenDetails && tokenDetails.owner && tokenDetails.owner.toLowerCase() === address.toLowerCase()) {
            console.log('✅ Token encontrado:', { tokenId, owner: tokenDetails.owner });
            
            // Obtener información del hotel
            const hotel = hotels.find(h => h.address?.toLowerCase() === tokenDetails.hotel?.toLowerCase());
            
            tokens.push({
              ...tokenDetails,
              tokenId,
              hotelInfo: hotel
            });
          }
        } catch (err: any) {
          // Token no existe o error al obtenerlo, continuar silenciosamente
          // No mostrar errores para evitar spam en la consola
          if (err.message?.includes('0x7e273289') || err.message?.includes('execution reverted')) {
            // Token no existe, continuar silenciosamente
            continue;
          }
          console.log(`❌ Token ${tokenId} error:`, err.message?.substring(0, 50) + '...');
          continue;
        }
      }
      
      console.log('📊 Tokens encontrados:', tokens.length);
      setUserTokens(tokens);
      
      if (tokens.length === 0) {
        console.log('ℹ️ No se encontraron tokens para este usuario');
        setError('No se encontraron reservas. Asegúrate de haber hecho una reserva.');
      }
    } catch (err: any) {
      console.error('Error loading user tokens:', err);
      setError('Error al cargar tus reservas. Verifica tu conexión y que tengas tokens reservados.');
    } finally {
      setIsLoading(false);
      loadingRef.current = false;
    }
  };

  const refreshTokens = async () => {
    loadingRef.current = false; // Reset loading flag
    await loadUserTokens();
  };

  return {
    userTokens,
    isLoading,
    error,
    loadUserTokens,
    refreshTokens
  };
}
