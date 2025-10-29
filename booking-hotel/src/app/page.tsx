'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Badge } from '@/components/badge';
import { CreateRoomModal } from '@/components/CreateRoomModal';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { RoomTokensGroup } from '@/components/RoomTokensGroup';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { useHotelContract } from '@/hooks/useHotelContract';
import { useHotelData } from '@/hooks/useHotelData';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { 
  Building2, 
  Plus, 
  Bed, 
  Wallet, 
  CheckCircle, 
  AlertCircle,
  Calendar,
  DollarSign,
  Star,
  MapPin,
  Phone,
  Mail,
  Users,
  TrendingUp,
  Filter,
  Search
} from 'lucide-react';

export default function HotelDashboard() {
  const { 
    isConnected, 
    address, 
    hasHotelRole, 
    isLoading: isConnecting, 
    error: connectionError, 
    connect 
  } = useEthersConnection();
  
  const { tokens, isLoading: isLoadingTokens, error: tokensError, refetch } = useHotelContract();
  const { hotelData, isLoading: isLoadingHotelData, error: hotelDataError } = useHotelData();
  const { error: globalError, handleError, clearError } = useErrorHandler();
  const [isCreateRoomModalOpen, setIsCreateRoomModalOpen] = useState(false);
  
  // Estados para filtros
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('all');
  const [roomNumberFilter, setRoomNumberFilter] = useState<string>('');

  const handleCreateRoomModalClose = () => {
    setIsCreateRoomModalOpen(false);
    // Refetch después de un delay para asegurar que la transacción se complete
    setTimeout(() => {
      refetch();
    }, 2000);
  };

  // Agrupar tokens por habitación
  const groupedTokens = tokens.reduce((acc, token) => {
    const roomKey = `${token.roomId}-${token.roomType}`;
    if (!acc[roomKey]) {
      acc[roomKey] = {
        roomId: token.roomId,
        roomType: token.roomType,
        tokens: []
      };
    }
    acc[roomKey].tokens.push(token);
    return acc;
  }, {} as Record<string, { roomId: number; roomType: number; tokens: any[] }>);

  // Aplicar filtros
  const filteredRoomGroups = Object.values(groupedTokens)
    .filter(roomGroup => {
      // Filtro por tipo de habitación
      if (roomTypeFilter !== 'all' && roomGroup.roomType.toString() !== roomTypeFilter) {
        return false;
      }
      
      // Filtro por número de habitación
      if (roomNumberFilter && !roomGroup.roomId.toString().includes(roomNumberFilter)) {
        return false;
      }
      
      return true;
    })
    .sort((a, b) => a.roomId - b.roomId);

  // Obtener tipos de habitación únicos para el filtro
  const availableRoomTypes = Array.from(new Set(Object.values(groupedTokens).map(room => room.roomType)))
    .sort()
    .map(type => ({
      value: type.toString(),
      label: type === 0 ? 'Standard' : type === 1 ? 'Deluxe' : type === 2 ? 'Suite' : `Tipo ${type}`
    }));

  // Efecto para manejar errores globales
  useEffect(() => {
    if (tokensError) {
      handleError(tokensError, 'TOKEN_FETCH_ERROR');
    }
    if (hotelDataError) {
      handleError(hotelDataError, 'HOTEL_DATA_ERROR');
    }
    if (connectionError) {
      handleError(connectionError, 'CONNECTION_ERROR');
    }
  }, [tokensError, hotelDataError, connectionError, handleError]);

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4 py-12">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-6 w-6 text-amber-500" />
                <span>Conecta tu Wallet</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600 dark:text-slate-400">
                Necesitas conectar tu wallet de MetaMask para acceder al panel del hotel.
              </p>
              <Button 
                onClick={connect} 
                disabled={isConnecting}
                className="w-full"
              >
                {isConnecting ? 'Conectando...' : 'Conectar MetaMask'}
              </Button>
              {connectionError && (
                <div className="text-red-500 text-sm">
                  {connectionError}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Verificar si tiene rol de hotel
  if (!hasHotelRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4 py-12">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-6 w-6 text-red-500" />
                <span>Acceso Denegado</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600 dark:text-slate-400">
                Tu wallet no tiene permisos de hotel registrados.
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-500">
                Contacta al administrador del sistema para registrarte como hotel.
              </p>
              <div className="text-xs text-slate-400 font-mono">
                Wallet: {address?.slice(0, 6)}...{address?.slice(-4)}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 rounded-2xl p-8 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  🏨 {hotelData?.name || 'Panel del Hotel'}
                </h1>
                <p className="text-blue-100 text-lg mb-4">
                  {hotelData?.description || 'Gestiona tus habitaciones y reservas de forma profesional'}
                </p>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-300" />
                    <span className="font-semibold text-green-200">Hotel Verificado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Wallet className="h-5 w-5" />
                    <span className="font-semibold text-blue-200">
                      {address?.slice(0, 6)}...{address?.slice(-4)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Building2 className="h-5 w-5" />
                    <span className="font-semibold">{Object.values(groupedTokens).length} habitación{Object.values(groupedTokens).length !== 1 ? 'es' : ''}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <p className="text-sm text-blue-100 mb-2">Total de Tokens</p>
                  <p className="text-4xl font-bold">
                    {isLoadingTokens ? '...' : tokens.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {globalError && (
          <div className="mb-6">
            <ErrorDisplay error={globalError} onClose={clearError} />
          </div>
        )}


        {/* Rooms Overview */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Gestión de Habitaciones
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Administra tus habitaciones y tokens de reserva
              </p>
            </div>
            <Button 
              onClick={() => setIsCreateRoomModalOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nueva Habitación
            </Button>
          </div>

          {/* Filtros */}
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Filtros:</span>
              </div>
              
              {/* Filtro por tipo de habitación */}
              <div className="flex items-center space-x-2">
                <label className="text-sm text-slate-600 dark:text-slate-400">Tipo:</label>
                <select
                  value={roomTypeFilter}
                  onChange={(e) => setRoomTypeFilter(e.target.value)}
                  className="px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos los tipos</option>
                  {availableRoomTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por número de habitación */}
              <div className="flex items-center space-x-2">
                <label className="text-sm text-slate-600 dark:text-slate-400">Número:</label>
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar habitación..."
                    value={roomNumberFilter}
                    onChange={(e) => setRoomNumberFilter(e.target.value)}
                    className="pl-8 pr-3 py-1 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
                  />
                </div>
              </div>

              {/* Contador de resultados */}
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {filteredRoomGroups.length} habitación{filteredRoomGroups.length !== 1 ? 'es' : ''} encontrada{filteredRoomGroups.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {isLoadingTokens ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 dark:text-slate-400 mt-4 text-lg">Cargando habitaciones...</p>
            </div>
          ) : filteredRoomGroups.length === 0 ? (
            <Card className="border-2 border-dashed border-slate-300 dark:border-slate-600">
              <CardContent className="text-center py-12">
                <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full flex items-center justify-center mb-6">
                  <Bed className="h-12 w-12 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {Object.values(groupedTokens).length === 0 ? 'No hay habitaciones creadas' : 'No se encontraron habitaciones'}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
                  {Object.values(groupedTokens).length === 0 
                    ? 'Comienza creando tu primera habitación para generar tokens de reserva y gestionar tu hotel.'
                    : 'Intenta ajustar los filtros para encontrar las habitaciones que buscas.'
                  }
                </p>
                {Object.values(groupedTokens).length === 0 && (
                  <Button 
                    onClick={() => setIsCreateRoomModalOpen(true)}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primera Habitación
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredRoomGroups.map((roomGroup) => (
                <RoomTokensGroup
                  key={`${roomGroup.roomId}-${roomGroup.roomType}`}
                  roomId={roomGroup.roomId}
                  roomType={roomGroup.roomType}
                  tokens={roomGroup.tokens}
                />
              ))}
            </div>
          )}
        </div>

        {/* Create Room Modal */}
        <CreateRoomModal
          isOpen={isCreateRoomModalOpen}
          onClose={handleCreateRoomModalClose}
        />

        {/* Footer with Hotel Information */}
        {hotelData && (
          <footer className="mt-16 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-white">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Hotel Details */}
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                  <Building2 className="h-5 w-5" />
                  <span>Hotel</span>
                </h3>
                <div className="space-y-2 text-sm text-slate-300">
                  <p><strong className="text-white">Nombre:</strong> {hotelData.name}</p>
                  <p><strong className="text-white">Categoría:</strong> {hotelData.category}</p>
                  <p><strong className="text-white">Precios:</strong> {hotelData.priceRange}</p>
                  {hotelData.starRating && (
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span><strong className="text-white">Rating:</strong> {hotelData.starRating} estrellas</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Location */}
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Ubicación</span>
                </h3>
                <div className="space-y-2 text-sm text-slate-300">
                  <p><strong className="text-white">Ciudad:</strong> {hotelData.location.city}</p>
                  <p><strong className="text-white">País:</strong> {hotelData.location.country}</p>
                  <p><strong className="text-white">Dirección:</strong> {hotelData.location.address}</p>
                </div>
              </div>

              {/* Contact */}
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                  <Phone className="h-5 w-5" />
                  <span>Contacto</span>
                </h3>
                <div className="space-y-2 text-sm text-slate-300">
                  <p><strong className="text-white">Teléfono:</strong> {hotelData.contact.phone}</p>
                  <p><strong className="text-white">Email:</strong> {hotelData.contact.email}</p>
                  {hotelData.contact.website && (
                    <p><strong className="text-white">Website:</strong> {hotelData.contact.website}</p>
                  )}
                </div>
              </div>

              {/* System Status */}
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Estado del Sistema</span>
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <span className="text-green-300">Hotel Verificado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Wallet className="h-4 w-4 text-blue-400" />
                    <span className="text-blue-300">Wallet Conectada</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Building2 className="h-4 w-4 text-purple-400" />
                    <span className="text-purple-300">{Object.values(groupedTokens).length} Habitaciones</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-yellow-400" />
                    <span className="text-yellow-300">{tokens.length} Tokens</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {hotelData.description && (
              <div className="mt-8 pt-6 border-t border-slate-700">
                <h4 className="text-sm font-semibold text-slate-200 mb-2">Descripción</h4>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {hotelData.description}
                </p>
              </div>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}