import { useState, useEffect } from 'react';
import { useEthersConnection } from './useEthersConnection';
import { getHotelByAddress } from '@/lib/database';
import { HotelDetails } from '@/types/hotel';

/**
 * Hook para manejar los datos del hotel desde la base de datos local
 */
export function useHotelData() {
  const { address } = useEthersConnection();
  const [hotelData, setHotelData] = useState<HotelDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address) {
      setHotelData(null);
      return;
    }

    const fetchHotelData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const hotel = getHotelByAddress(address);
        if (hotel) {
          setHotelData(hotel);
        } else {
          setError('Hotel no encontrado en la base de datos. Contacta al administrador para registrarte.');
        }
      } catch (err) {
        console.error('Error fetching hotel data:', err);
        setError('Error al cargar los datos del hotel');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHotelData();
  }, [address]);

  const refetch = async () => {
    if (!address) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const hotel = getHotelByAddress(address);
      if (hotel) {
        setHotelData(hotel);
      } else {
        setError('Hotel no encontrado en la base de datos');
      }
    } catch (err) {
      console.error('Error refetching hotel data:', err);
      setError('Error al recargar los datos del hotel');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    hotelData,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook para obtener estadísticas del hotel
 */
export function useHotelStats() {
  const { hotelData } = useHotelData();
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    totalRevenue: 0,
    averageRating: 0,
  });

  useEffect(() => {
    if (hotelData) {
      // Aquí podrías calcular estadísticas más complejas
      // Por ahora, valores de ejemplo
      setStats({
        totalRooms: hotelData.rooms?.length || 0,
        availableRooms: Math.floor((hotelData.rooms?.length || 0) * 0.7),
        occupiedRooms: Math.floor((hotelData.rooms?.length || 0) * 0.3),
        totalRevenue: 0, // Se calcularía desde los tokens
        averageRating: hotelData.starRating || 0,
      });
    }
  }, [hotelData]);

  return stats;
}
