'use client';

import { useState, useEffect, useCallback } from 'react';
import { getHotels, getHotelById, migrateHotelsWithoutId, forceMigrateAllHotels } from '@/lib/database';
import { HotelDetails } from '@/types/hotel';

export function useHotels() {
  const [hotels, setHotels] = useState<HotelDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHotels = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Migración forzada para corregir amenities y IDs
      forceMigrateAllHotels();
      
      // Pequeño delay para asegurar que la migración se complete
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const hotelsData = getHotels();
      setHotels(hotelsData);
    } catch (err: any) {
      console.error('Error fetching hotels:', err);
      setError(err.message || 'Error al cargar los hoteles');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  // Escuchar cambios en localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'hotel_booking_hotels') {
        fetchHotels();
      }
    };

    const handleFocus = () => {
      fetchHotels();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchHotels]);

  const refetch = useCallback(() => {
    fetchHotels();
  }, [fetchHotels]);

  return {
    hotels,
    isLoading,
    error,
    refetch,
  };
}

export function useHotel(id: string) {
  const [hotel, setHotel] = useState<HotelDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Migración forzada para corregir amenities y IDs
        forceMigrateAllHotels();
        
        const allHotels = getHotels();
        const hotelData = getHotelById(id);
        
        if (hotelData) {
          setHotel(hotelData);
        } else {
          setError(`Hotel no encontrado. ID buscado: ${id}`);
        }
      } catch (err: any) {
        console.error('Error fetching hotel:', err);
        setError(err.message || 'Error al cargar el hotel');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchHotel();
    }
  }, [id]);

  return {
    hotel,
    isLoading,
    error,
  };
}
