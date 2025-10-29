'use client';

import { useState, useEffect } from 'react';
import { AdminStats } from '@/types/admin';

interface UseDashboardStats {
  stats: AdminStats | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useDashboardStats(): UseDashboardStats {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // TODO: Implementar cálculo de estadísticas desde blockchain y localStorage
      // Por ahora retornamos estadísticas básicas
      const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
      
      const calculatedStats: AdminStats = {
        totalHotels: hotels.length,
        totalRooms: hotels.reduce((acc: number, hotel: any) => acc + (hotel.rooms?.length || 0), 0),
        totalTokens: 0, // TODO: Calcular desde blockchain
        activeReservations: 0, // TODO: Calcular desde blockchain
        totalRevenue: '0', // TODO: Calcular desde blockchain
        monthlyRevenue: '0', // TODO: Calcular desde blockchain
      };

      setStats(calculatedStats);
    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err);
      setError(err.message || 'Error al cargar estadísticas');
      setStats(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    isLoading,
    error,
    refetch: fetchStats,
  };
}

