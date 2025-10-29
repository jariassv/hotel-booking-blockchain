'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useEthersConnection } from './useEthersConnection';
import { CONTRACT_CONFIG, TOKEN_SEARCH_CONFIG, FORMAT_UTILS, ROOM_TYPES, TOKEN_STATUS, STATUS_COLORS } from '@/config/contract';

export interface TokenDetails {
  tokenId: number;
  roomType: number;
  price: string;
  startDate: string;
  endDate: string;
  status: number;
  owner: string;
  metadata?: string;
}

export function useHotelContract() {
  const { provider, signer, isConnected, address } = useEthersConnection();
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (provider && isConnected) {
      try {
        console.log('🔗 Creando instancia del contrato...');
        console.log('📍 Dirección del contrato:', CONTRACT_CONFIG.ADDRESS);
        console.log('🔌 Provider disponible:', !!provider);
        console.log('✍️ Signer disponible:', !!signer);
        
        const contractInstance = new ethers.Contract(
          CONTRACT_CONFIG.ADDRESS,
          CONTRACT_CONFIG.ABI,
          signer || provider
        );
        setContract(contractInstance);
        setError(null);
        console.log('✅ Contrato inicializado correctamente');
      } catch (err: any) {
        console.error('❌ Error creating contract instance:', err);
        setError(`Error al conectar con el contrato: ${err.message}`);
      }
    } else {
      console.log('⚠️ Provider o conexión no disponible');
      setContract(null);
    }
  }, [provider, signer, isConnected]);

  const getHotelTokens = async (hotelAddress: string): Promise<TokenDetails[]> => {
    console.log('🏨 Obteniendo tokens para hotel:', hotelAddress);
    console.log('📋 Contrato disponible:', !!contract);
    console.log('🔌 Provider disponible:', !!provider);
    console.log('✍️ Signer disponible:', !!signer);
    console.log('🔗 Conectado:', isConnected);
    
    // Crear instancia del contrato directamente
    let contractToUse: ethers.Contract | null = null;
    
    if (provider && isConnected) {
      try {
        console.log('🔧 Creando instancia del contrato...');
        contractToUse = new ethers.Contract(
          CONTRACT_CONFIG.ADDRESS,
          CONTRACT_CONFIG.ABI,
          signer || provider
        );
        console.log('✅ Instancia del contrato creada');
      } catch (error) {
        console.error('❌ Error creando instancia del contrato:', error);
        console.log('📭 No se puede crear instancia del contrato, devolviendo 0 tokens');
        return [];
      }
    } else {
      console.log('⚠️ Provider o conexión no disponible');
      console.log('📭 Devolviendo 0 tokens');
      return [];
    }
    
    if (!contractToUse) {
      console.log('⚠️ No se pudo crear instancia del contrato');
      console.log('📭 Devolviendo 0 tokens');
      return [];
    }
    
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔍 Buscando tokens reales en la blockchain...');
      console.log('🏨 Dirección del hotel:', hotelAddress);
      console.log('📋 Contrato disponible:', !!contract);
      
      // Ejecutar debugging del contrato
      await debugContractConnection(contractToUse);
      
      // Método directo: buscar tokens en un rango limitado
      console.log('🚀 Buscando tokens directamente...');
      
      let realTokens: TokenDetails[] = [];
      const maxTokensToCheck = 50; // Límite razonable para buscar tokens
      
      console.log(`🔍 Buscando tokens del 1 al ${maxTokensToCheck} para hotel: ${hotelAddress}...`);
      
      for (let i = 1; i <= maxTokensToCheck; i++) {
        try {
          const tokenDetails = await contractToUse.getTokenDetails(i);
          
          console.log(`📋 Token ${i} encontrado:`, {
            hotel: tokenDetails.hotel,
            roomType: tokenDetails.roomType,
            price: tokenDetails.price,
            status: tokenDetails.status
          });
          
          // Verificar si el token pertenece al hotel actual
          const isHotelToken = tokenDetails.hotel.toLowerCase() === hotelAddress.toLowerCase();
          console.log(`🏨 ¿Pertenece al hotel? ${isHotelToken} (${tokenDetails.hotel} vs ${hotelAddress})`);
          
          if (isHotelToken) {
            // Verificar que el token tenga datos válidos
            const isValidToken = tokenDetails.roomType !== undefined && 
                                tokenDetails.price !== undefined &&
                                tokenDetails.startDate !== undefined &&
                                tokenDetails.endDate !== undefined;
            
            console.log(`✅ ¿Token válido? ${isValidToken}`);
            
            if (isValidToken) {
              // Formatear fechas de manera segura
              const startDateNum = Number(tokenDetails.startDate);
              const endDateNum = Number(tokenDetails.endDate);
              
              console.log(`📅 Fechas del token ${i}:`, {
                startDate: startDateNum,
                endDate: endDateNum,
                startDateFormatted: new Date(startDateNum * 1000).toISOString().split('T')[0],
                endDateFormatted: new Date(endDateNum * 1000).toISOString().split('T')[0]
              });
              
              const transformedToken = {
                tokenId: i,
                roomType: Number(tokenDetails.roomType),
                price: ethers.formatEther(tokenDetails.price),
                startDate: new Date(startDateNum * 1000).toISOString().split('T')[0],
                endDate: new Date(endDateNum * 1000).toISOString().split('T')[0],
                status: Number(tokenDetails.status),
                owner: tokenDetails.payer
              };
              
              console.log(`✅ Token ${i} agregado:`, {
                tokenId: transformedToken.tokenId,
                roomType: transformedToken.roomType,
                price: transformedToken.price,
                status: transformedToken.status
              });
              realTokens.push(transformedToken);
            }
          }
        } catch (error) {
          // Token no existe o no es accesible, continuar con el siguiente
          console.log(`❌ Token ${i} no existe o error:`, error.message);
          continue;
        }
      }

      console.log(`📊 Resumen de tokens encontrados:`);
      console.log(`   - Tokens escaneados: ${maxTokensToCheck}`);
      console.log(`   - Tokens del hotel encontrados: ${realTokens.length}`);
      console.log(`   - Dirección del hotel: ${hotelAddress}`);
      
      if (realTokens.length > 0) {
        console.log(`✅ Encontrados ${realTokens.length} tokens reales para el hotel`);
        console.log(`📋 Detalles de tokens encontrados:`, realTokens.map(t => ({
          tokenId: t.tokenId,
          roomType: t.roomType,
          price: t.price,
          status: t.status
        })));
        return realTokens;
      } else {
        console.log('⚠️ No se encontraron tokens reales para este hotel');
        console.log('💡 El hotel necesita crear tokens usando booking-hotel');
        console.log('📭 Devolviendo 0 tokens (sin datos mock)');
        return [];
      }

    } catch (err: any) {
      console.error('❌ Error fetching hotel tokens:', err);
      console.log('📭 Error al cargar tokens, devolviendo 0 tokens');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const debugContractConnection = async (contractInstance?: ethers.Contract) => {
    const contractToDebug = contractInstance || contract;
    
    if (!contractToDebug) {
      console.log('❌ Contrato no disponible para debugging');
      return;
    }

    try {
      console.log('🔍 Debugging conexión del contrato...');
      console.log('📍 Dirección del contrato:', CONTRACT_CONFIG.ADDRESS);
      
      // Probar funciones básicas del contrato
      try {
        const totalSupply = await contractToDebug.totalSupply();
        console.log('📊 Total supply del contrato:', totalSupply.toString());
      } catch (error) {
        console.log('⚠️ totalSupply() no disponible en este contrato:', error.message);
      }
      
      // Probar si podemos obtener detalles de un token específico
      try {
        const token1 = await contractToDebug.getTokenDetails(1);
        console.log('🔍 Token 1 encontrado:', token1);
      } catch (error) {
        console.log('❌ No se puede acceder al token 1:', error.message);
      }
      
    } catch (error) {
      console.error('❌ Error en debugging del contrato:', error);
    }
  };

  const getMockTokens = (hotelAddress: string): TokenDetails[] => {
    console.log('🎭 Generando tokens mock para hotel:', hotelAddress);
    
    const mockTokens: TokenDetails[] = [
      {
        tokenId: 1,
        roomType: 0, // Standard
        price: '0.1',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 0, // Disponible
        owner: hotelAddress
      },
      {
        tokenId: 2,
        roomType: 1, // Deluxe
        price: '0.2',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 0, // Disponible
        owner: hotelAddress
      },
      {
        tokenId: 3,
        roomType: 2, // Suite
        price: '0.5',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 0, // Disponible
        owner: hotelAddress
      },
      {
        tokenId: 4,
        roomType: 0, // Standard
        price: '0.15',
        startDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 0, // Disponible
        owner: hotelAddress
      },
      {
        tokenId: 5,
        roomType: 1, // Deluxe
        price: '0.25',
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 0, // Disponible
        owner: hotelAddress
      }
    ];
    
    console.log('🎭 Tokens mock creados:', mockTokens.length);
    return mockTokens;
  };

  const getTokenDetails = async (tokenId: number): Promise<TokenDetails | null> => {
    if (!contract) {
      throw new Error('Contrato no disponible');
    }

    try {
      // Primero verificar si el token existe usando ownerOf
      // Si ownerOf falla, el token no existe
      const owner = await contract.ownerOf(tokenId);
      
      // Si llegamos aquí, el token existe, ahora obtener sus detalles
      const tokenData = await contract.getTokenDetails(tokenId);
      
      // Debug: mostrar valores raw del contrato
      console.log(`🔍 Token ${tokenId} detalles raw:`, {
        hotel: tokenData.hotel,
        roomId: tokenData.roomId.toString(),
        roomType: tokenData.roomType.toString(),
        startDate: tokenData.startDate.toString(),
        endDate: tokenData.endDate.toString(),
        status: tokenData.status.toString(),
        price: tokenData.price.toString(),
        payer: tokenData.payer
      });
      
      // Debug adicional: verificar tipos y valores
      console.log(`🔍 Token ${tokenId} tipos y valores:`, {
        hotelType: typeof tokenData.hotel,
        roomIdType: typeof tokenData.roomId,
        roomTypeType: typeof tokenData.roomType,
        startDateType: typeof tokenData.startDate,
        endDateType: typeof tokenData.endDate,
        statusType: typeof tokenData.status,
        priceType: typeof tokenData.price,
        payerType: typeof tokenData.payer
      });
      
      // Validar y formatear fechas
      const startDateNum = Number(tokenData.startDate);
      const endDateNum = Number(tokenData.endDate);
      
      let formattedStartDate = 'Fecha no disponible';
      let formattedEndDate = 'Fecha no disponible';
      
      // Debug: mostrar valores numéricos
      console.log(`🔍 Token ${tokenId} fechas numéricas:`, {
        startDateNum,
        endDateNum,
        startDateValid: !isNaN(startDateNum) && startDateNum > 0,
        endDateValid: !isNaN(endDateNum) && endDateNum > 0,
        startDateAsDate: new Date(startDateNum * 1000),
        endDateAsDate: new Date(endDateNum * 1000),
        startDateAsDays: new Date(startDateNum * 24 * 60 * 60 * 1000),
        endDateAsDays: new Date(endDateNum * 24 * 60 * 60 * 1000)
      });
      
      // Función helper para formatear fechas con manejo específico
      const formatDate = (dateNum: number, dateName: string) => {
        console.log(`🔍 Formateando ${dateName}:`, { dateNum, type: typeof dateNum });
        
        if (isNaN(dateNum) || dateNum <= 0) {
          console.log(`❌ ${dateName} es inválido:`, dateNum);
          return 'Fecha no disponible';
        }
        
        try {
          let date: Date;
          let interpretation = '';
          
          // Manejar casos específicos basados en los valores que vemos
          if (dateNum > 1000000000) {
            // Timestamp Unix (segundos desde 1970) - como 1761436800
            date = new Date(dateNum * 1000);
            interpretation = 'timestamp Unix (segundos)';
          } else if (dateNum > 1000000) {
            // Timestamp Unix en milisegundos
            date = new Date(dateNum);
            interpretation = 'timestamp Unix (milisegundos)';
          } else if (dateNum > 1000) {
            // Posiblemente días desde epoch
            date = new Date(dateNum * 24 * 60 * 60 * 1000);
            interpretation = 'días desde epoch';
          } else {
            // Para valores muy pequeños como 2, intentar como días
            date = new Date(dateNum * 24 * 60 * 60 * 1000);
            interpretation = 'días desde epoch (pequeño)';
          }
          
          console.log(`🔍 ${dateName} interpretación:`, {
            original: dateNum,
            interpretation,
            date: date.toISOString(),
            year: date.getFullYear(),
            isValid: date.getTime() > 0 && !isNaN(date.getTime()) && date.getFullYear() > 1970
          });
          
          // Verificar que la fecha es válida y no es 1970
          if (date.getTime() > 0 && !isNaN(date.getTime()) && date.getFullYear() > 1970) {
            const formatted = date.toISOString().split('T')[0];
            console.log(`✅ ${dateName} formateado:`, formatted);
            return formatted;
          } else {
            console.log(`❌ ${dateName} fecha inválida:`, date.toISOString());
          }
        } catch (err) {
          console.warn(`Error formateando ${dateName} para token ${tokenId}:`, err);
        }
        
        console.log(`❌ ${dateName} usando fallback: Fecha no disponible`);
        return 'Fecha no disponible';
      };
      
      formattedStartDate = formatDate(startDateNum, 'startDate');
      formattedEndDate = formatDate(endDateNum, 'endDate');

      // Debug: mostrar precio formateado
      const formattedPrice = ethers.formatEther(tokenData.price);
      console.log(`🔍 Token ${tokenId} precio:`, {
        priceRaw: tokenData.price.toString(),
        priceFormatted: formattedPrice,
        priceType: typeof tokenData.price
      });

      return {
        tokenId,
        roomType: Number(tokenData.roomType),
        price: formattedPrice,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        status: Number(tokenData.status),
        owner: owner,
        hotel: tokenData.hotel,
        roomId: Number(tokenData.roomId),
        payer: tokenData.payer
      };
    } catch (err: any) {
      // Si ownerOf falla, el token no existe
      if (err.message?.includes('ERC721: invalid token ID') || 
          err.message?.includes('execution reverted') ||
          err.code === 'CALL_EXCEPTION') {
        console.log(`Token ${tokenId} no existe`);
        return null;
      }
      console.error(`Error getting details for token ${tokenId}:`, err);
      return null;
    }
  };

  return {
    contract,
    getHotelTokens,
    getTokenDetails,
    debugContractConnection,
    isLoading,
    error,
    isConnected
  };
}
