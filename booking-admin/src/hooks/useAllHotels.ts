'use client';

import { useState, useEffect } from 'react';
import { Hotel } from '@/types/admin';

interface UseAllHotels {
  hotels: Hotel[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAllHotels(): UseAllHotels {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHotels = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // TODO: Implementar carga desde localStorage o backend
      // Por ahora retornamos array vacío
      const storedHotels = localStorage.getItem('hotels');
      if (storedHotels) {
        setHotels(JSON.parse(storedHotels));
      } else {
        setHotels([]);
      }
    } catch (err: any) {
      console.error('Error fetching hotels:', err);
      setError(err.message || 'Error al cargar hoteles');
      setHotels([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  return {
    hotels,
    isLoading,
    error,
    refetch: fetchHotels,
  };
}

