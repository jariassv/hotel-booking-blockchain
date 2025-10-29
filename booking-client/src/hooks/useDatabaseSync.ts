'use client';

import { useState, useEffect, useCallback } from 'react';
import { HotelDetails } from '@/types/hotel';
import { getHotels, addHotel, updateHotel, deleteHotel, clearAllHotels } from '@/lib/database';

export interface DatabaseSyncStatus {
  isOnline: boolean;
  lastSync: Date | null;
  pendingChanges: number;
  syncError: string | null;
}

export interface DatabaseSyncOptions {
  autoSync: boolean;
  syncInterval: number; // en milisegundos
  retryAttempts: number;
  retryDelay: number; // en milisegundos
}

const DEFAULT_OPTIONS: DatabaseSyncOptions = {
  autoSync: true,
  syncInterval: 30000, // 30 segundos
  retryAttempts: 3,
  retryDelay: 1000 // 1 segundo
};

export function useDatabaseSync(options: Partial<DatabaseSyncOptions> = {}) {
  const [status, setStatus] = useState<DatabaseSyncStatus>({
    isOnline: true,
    lastSync: null,
    pendingChanges: 0,
    syncError: null
  });
  
  const [hotels, setHotels] = useState<HotelDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const syncOptions = { ...DEFAULT_OPTIONS, ...options };

  // Detectar cambios en localStorage
  const detectChanges = useCallback(() => {
    try {
      const currentHotels = getHotels();
      const hasChanges = JSON.stringify(currentHotels) !== JSON.stringify(hotels);
      
      if (hasChanges) {
        setStatus(prev => ({
          ...prev,
          pendingChanges: prev.pendingChanges + 1
        }));
      }
    } catch (error) {
      console.error('Error detecting changes:', error);
    }
  }, [hotels]);

  // Sincronizar datos
  const syncData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔄 Iniciando sincronización de base de datos...');
      
      // Obtener hoteles actuales
      const currentHotels = getHotels();
      setHotels(currentHotels);
      
      setStatus(prev => ({
        ...prev,
        isOnline: true,
        lastSync: new Date(),
        pendingChanges: 0,
        syncError: null
      }));
      
      console.log('✅ Sincronización completada:', currentHotels.length, 'hoteles');
      
    } catch (error: any) {
      console.error('❌ Error en sincronización:', error);
      setError(error.message);
      setStatus(prev => ({
        ...prev,
        syncError: error.message
      }));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sincronización automática
  useEffect(() => {
    if (!syncOptions.autoSync) return;

    const interval = setInterval(() => {
      detectChanges();
      syncData();
    }, syncOptions.syncInterval);

    return () => clearInterval(interval);
  }, [syncOptions.autoSync, syncOptions.syncInterval, detectChanges, syncData]);

  // Cargar datos iniciales
  useEffect(() => {
    syncData();
  }, [syncData]);

  // Detectar cambios en localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'hotel_booking_hotels') {
        console.log('📝 Cambios detectados en localStorage');
        detectChanges();
        syncData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [detectChanges, syncData]);

  // Detectar cambios en la ventana (para cambios en la misma pestaña)
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔄 Ventana enfocada, verificando cambios...');
      detectChanges();
      syncData();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [detectChanges, syncData]);

  // Operaciones CRUD
  const addHotelSync = useCallback(async (hotel: HotelDetails) => {
    try {
      const success = addHotel(hotel);
      if (success) {
        await syncData();
        console.log('✅ Hotel agregado:', hotel.name);
      }
      return success;
    } catch (error: any) {
      console.error('❌ Error agregando hotel:', error);
      setError(error.message);
      return false;
    }
  }, [syncData]);

  const updateHotelSync = useCallback(async (address: string, updates: Partial<HotelDetails>) => {
    try {
      const success = updateHotel(address, updates);
      if (success) {
        await syncData();
        console.log('✅ Hotel actualizado:', address);
      }
      return success;
    } catch (error: any) {
      console.error('❌ Error actualizando hotel:', error);
      setError(error.message);
      return false;
    }
  }, [syncData]);

  const deleteHotelSync = useCallback(async (address: string) => {
    try {
      const success = deleteHotel(address);
      if (success) {
        await syncData();
        console.log('✅ Hotel eliminado:', address);
      }
      return success;
    } catch (error: any) {
      console.error('❌ Error eliminando hotel:', error);
      setError(error.message);
      return false;
    }
  }, [syncData]);

  const clearAllHotelsSync = useCallback(async () => {
    try {
      const success = clearAllHotels();
      if (success) {
        await syncData();
        console.log('✅ Todos los hoteles eliminados');
      }
      return success;
    } catch (error: any) {
      console.error('❌ Error eliminando todos los hoteles:', error);
      setError(error.message);
      return false;
    }
  }, [syncData]);

  // Forzar sincronización
  const forceSync = useCallback(async () => {
    console.log('🔄 Forzando sincronización...');
    await syncData();
  }, [syncData]);

  // Limpiar errores
  const clearError = useCallback(() => {
    setError(null);
    setStatus(prev => ({
      ...prev,
      syncError: null
    }));
  }, []);

  return {
    // Estado
    hotels,
    isLoading,
    error,
    status,
    
    // Operaciones
    addHotel: addHotelSync,
    updateHotel: updateHotelSync,
    deleteHotel: deleteHotelSync,
    clearAllHotels: clearAllHotelsSync,
    
    // Utilidades
    forceSync,
    clearError,
    syncData
  };
}
