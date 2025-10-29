'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { useHotelContract } from '@/hooks/useHotelContract';
import { Button } from '@/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Badge } from '@/components/badge';
import { RoomCard } from '@/components/RoomCard';
import { RoomDetailsModal } from '@/components/RoomDetailsModal';
import { EnhancedRoomDisplay } from '@/components/EnhancedRoomDisplay';
import { SidebarFilters } from '@/components/SidebarFilters';
import { ReservationModal } from '@/components/ReservationModal';
import { useReservation } from '@/hooks/useReservation';
import { useHotel } from '@/hooks/useHotels';
import { 
  ArrowLeft,
  MapPin, 
  Star, 
  Wifi, 
  Car, 
  Utensils, 
  Dumbbell, 
  Waves,
  Heart,
  AlertCircle,
  Wallet,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';

export default function HotelDetailsPage() {
  const params = useParams();
  const hotelId = params.id as string;
  const { isConnected, address } = useEthersConnection();
  const { hotel, isLoading: hotelLoading, error: hotelError } = useHotel(hotelId);
  const { getHotelTokens, debugContractConnection, isLoading: tokensLoading, error: tokensError } = useHotelContract();
  const { reserveToken, isProcessing: isReservationProcessing, userAddress } = useReservation();
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<any>(null);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [tokens, setTokens] = useState<any[]>([]);
  const [isLoadingTokens, setIsLoadingTokens] = useState(false);
  const tokensLoadedRef = useRef(false);
  const [filters, setFilters] = useState({
    searchQuery: '',
    priceRange: { min: 0, max: 1000 },
    checkIn: '',
    checkOut: '',
    roomTypes: [] as string[],
    starRating: [] as number[]
  });

  // Cargar tokens cuando el hotel esté disponible
  useEffect(() => {
    const loadTokens = async () => {
      if (hotel && hotel.address && isConnected && !tokensLoadedRef.current) {
        console.log('🔄 Cargando tokens para hotel:', hotel.address);
        console.log('📍 Hotel ID:', hotelId);
        console.log('🏨 Hotel data:', hotel);
        console.log('🔗 Wallet conectada:', isConnected);
        console.log('📍 Dirección del hotel:', hotel.address);
        
        setIsLoadingTokens(true);
        try {
          // Esperar un poco para que el contrato se inicialice
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const hotelTokens = await getHotelTokens(hotel.address);
          console.log('✅ Tokens cargados:', hotelTokens);
          console.log('📊 Cantidad de tokens:', hotelTokens.length);
          setTokens(hotelTokens);
          tokensLoadedRef.current = true;
        } catch (error) {
          console.error('❌ Error loading tokens:', error);
        } finally {
          setIsLoadingTokens(false);
        }
      }
    };

    loadTokens();
  }, [hotel?.address, isConnected, hotelId]);

  const getAmenityIcon = (amenity: string) => {
    const iconMap: { [key: string]: any } = {
      'WiFi': Wifi,
      'Estacionamiento': Car,
      'Restaurante': Utensils,
      'Gimnasio': Dumbbell,
      'Piscina': Waves,
      'Spa': Heart,
    };
    return iconMap[amenity] || Wifi;
  };


  const handleRoomClick = (room: any) => {
    setSelectedRoom(room);
    setIsRoomModalOpen(true);
  };

  const handleReserveToken = (token: any) => {
    setSelectedToken(token);
    setIsReservationModalOpen(true);
  };

  const handleConfirmReservation = async (tokenId: number, price: string) => {
    try {
      await reserveToken(tokenId, price);
      // Cerrar modal y recargar tokens
      setIsReservationModalOpen(false);
      setSelectedToken(null);
      // Recargar tokens para mostrar el cambio de estado
      if (hotel?.address) {
        const updatedTokens = await getHotelTokens(hotel.address);
        setTokens(updatedTokens);
      }
    } catch (error) {
      console.error('Error en la reserva:', error);
      throw error;
    }
  };

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      searchQuery: '',
      priceRange: { min: 0, max: 1000 },
      checkIn: '',
      checkOut: '',
      roomTypes: [],
      starRating: []
    });
  };

  // Obtener tipos de habitación disponibles
  const availableRoomTypes = [...new Set(tokens.map(token => {
    const roomTypeMap = { 0: 'Standard', 1: 'Deluxe', 2: 'Suite' };
    return roomTypeMap[token.roomType as keyof typeof roomTypeMap];
  }))];

  // Función para aplicar filtros a los tokens
  const applyFilters = (tokensToFilter: any[]) => {
    const filteredTokens = tokensToFilter.filter(token => {
      // Filtro de búsqueda
      const roomTypeName = ['Standard', 'Deluxe', 'Suite'][token.roomType];
      const matchesSearch = !filters.searchQuery || 
        roomTypeName?.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        token.tokenId?.toString().includes(filters.searchQuery.toLowerCase());

      // Filtro de precio
      const tokenPrice = parseFloat(token.price);
      const minPrice = filters.priceRange.min || 0;
      const maxPrice = filters.priceRange.max || 1000;
      const matchesPrice = tokenPrice >= minPrice && tokenPrice <= maxPrice;

      // Filtro de fechas
      const matchesCheckIn = !filters.checkIn || token.startDate <= filters.checkIn;
      const matchesCheckOut = !filters.checkOut || token.endDate >= filters.checkOut;

      // Filtro de tipo de habitación
      const matchesRoomType = filters.roomTypes.length === 0 || 
                             filters.roomTypes.includes(roomTypeName || '');

      return matchesSearch && matchesPrice && matchesCheckIn && matchesCheckOut && matchesRoomType;
    });
    
    return filteredTokens;
  };

  // Contar tokens filtrados
  const filteredTokenCount = applyFilters(tokens).length;

  if (hotelLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Cargando hotel...</p>
          </div>
        </div>
      </div>
    );
  }

  if (hotelError || !hotel) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4 py-12">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-6 w-6 text-red-500" />
                <span>Hotel no encontrado</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {hotelError || 'El hotel solicitado no existe.'}
              </p>
              <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg mb-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>ID buscado:</strong> {hotelId}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>Error:</strong> {hotelError || 'Hotel no encontrado en la base de datos'}
                </p>
              </div>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver al inicio
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header Empresarial */}
      <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {/* Logo y Navegación */}
            <div className="flex items-center space-x-6">
              <Link href="/" className="flex items-center space-x-3 group">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 group-hover:bg-white/20 transition-all duration-200">
                  <ArrowLeft className="h-5 w-5" />
                </div>
                <span className="text-lg font-semibold group-hover:text-blue-300 transition-colors">
                  Volver al Inicio
                </span>
              </Link>
              
              <div className="hidden md:block h-6 w-px bg-white/20"></div>
              
              <div className="hidden md:flex items-center space-x-2 text-sm">
                <MapPin className="h-4 w-4 text-blue-300" />
                <span className="text-slate-300">
                  {hotel.location?.city}, {hotel.location?.country}
                </span>
              </div>
            </div>

            {/* Información del Hotel */}
            <div className="hidden lg:flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{hotel.name}</div>
                <div className="flex items-center justify-center space-x-1 text-sm text-slate-300">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${
                        i < parseInt(hotel.starRating) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-slate-500'
                      }`} 
                    />
                  ))}
                  <span className="ml-2">{hotel.starRating}/5</span>
                </div>
              </div>
            </div>

            {/* Wallet Status */}
            <div className="flex items-center space-x-4">
              {isConnected ? (
                <div className="flex items-center space-x-3 bg-green-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-green-500/30">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <Wallet className="h-4 w-4 text-green-400" />
                  <span className="text-sm font-medium text-green-300">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </span>
                </div>
              ) : (
                <Button 
                  variant="outline" 
                  size="sm"
                  className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 hover:border-white/30"
                >
                  <Wallet className="h-4 w-4 mr-2" />
                  Conectar Wallet
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hotel Info Empresarial */}
        <Card className="mb-8 shadow-xl border-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900">
          <CardContent className="p-0">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
              {/* Imagen del Hotel */}
              <div className="lg:col-span-1">
                <div className="relative h-64 lg:h-full min-h-[300px] bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 rounded-l-lg lg:rounded-l-lg lg:rounded-r-none">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-slate-600 dark:text-slate-400">
                      <div className="text-6xl mb-4">🏨</div>
                      <p className="text-lg font-semibold">Hotel {hotel.name}</p>
                    </div>
                  </div>
                  {/* Badge de categoría */}
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-blue-600 text-white px-3 py-1">
                      {hotel.category === 'luxury' ? 'Lujo' : hotel.category === 'business' ? 'Negocios' : 'Turismo'}
                    </Badge>
                  </div>
                </div>
              </div>
              
              {/* Información del Hotel */}
              <div className="lg:col-span-2 p-8">
                <div className="space-y-6">
                  {/* Header del Hotel */}
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                      {hotel.name}
                    </h1>
                    <div className="flex items-center space-x-6 mb-4">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-5 w-5 text-blue-600" />
                        <span className="text-slate-600 dark:text-slate-400 font-medium">
                          {hotel.location?.city}, {hotel.location?.country}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-5 w-5 ${
                              i < parseInt(hotel.starRating) 
                                ? 'text-yellow-400 fill-current' 
                                : 'text-slate-300'
                            }`} 
                          />
                        ))}
                        <span className="ml-2 text-slate-600 dark:text-slate-400 font-medium">
                          {hotel.starRating}/5
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                      {hotel.description}
                    </p>
                  </div>
                  
                  {/* Amenities */}
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                      Comodidades y Servicios
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {hotel.amenities?.map((amenity, index) => {
                        const IconComponent = getAmenityIcon(amenity);
                        return (
                          <div key={index} className="flex items-center space-x-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                            <IconComponent className="h-5 w-5 text-blue-600" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {amenity}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* Información adicional */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {hotel.starRating}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Estrellas
                      </div>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {tokens.length}
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Habitaciones
                      </div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        NFT
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        Blockchain
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>


        {/* Sección de Habitaciones */}
        <div className="mb-8">
          {/* Título de la Sección */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Fechas Disponibles para Reserva
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Selecciona una fecha específica y reserva tu habitación con tecnología blockchain NFT
            </p>
          </div>

          {/* Layout de Dos Columnas */}
          <div className="flex gap-8">
            {/* Columna Izquierda - Filtros */}
            <div className="w-80 flex-shrink-0">
              <SidebarFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                onClearFilters={handleClearFilters}
                availableRoomTypes={availableRoomTypes}
                tokenCount={filteredTokenCount}
              />
            </div>

            {/* Columna Derecha - Habitaciones */}
            <div className="flex-1 min-w-0">
            {isLoadingTokens ? (
              <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900">
                <CardContent className="p-8">
                  <div className="text-center py-12">
                    <div className="relative">
                      <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 mx-auto"></div>
                      <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto absolute top-0 left-1/2 transform -translate-x-1/2"></div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-4 text-lg font-medium">
                      🔍 Buscando habitaciones en la blockchain...
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
                      Conectando con el smart contract para obtener tokens NFT reales
                    </p>
                    <div className="mt-4 flex justify-center space-x-2 text-xs text-slate-400">
                      <div className="animate-pulse">🔗</div>
                      <div className="animate-pulse">⛓️</div>
                      <div className="animate-pulse">🔗</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : tokensError ? (
              <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900">
                <CardContent className="p-8">
                  <div className="text-center py-12">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600 dark:text-red-400 text-lg font-medium mb-2">
                      Error al cargar habitaciones
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500 mb-4">
                      {tokensError}
                    </p>
                    <Button 
                      onClick={() => window.location.reload()} 
                      variant="outline"
                      className="mt-4"
                    >
                      Reintentar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : tokens.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-12 max-w-2xl mx-auto">
                  <div className="text-8xl mb-6">🏨</div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                    No hay habitaciones disponibles
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
                    Este hotel aún no ha creado tokens NFT para sus habitaciones
                  </p>
                  <p className="text-slate-500 dark:text-slate-500 mb-8">
                    Vuelve más tarde o contacta al hotel para más información
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button 
                      onClick={() => {
                        tokensLoadedRef.current = false;
                        window.location.reload();
                      }}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3"
                    >
                      <RefreshCw className="h-5 w-5 mr-2" />
                      Buscar Tokens Reales
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => window.history.back()}
                      className="px-8 py-3"
                    >
                      <ArrowLeft className="h-5 w-5 mr-2" />
                      Volver Atrás
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <EnhancedRoomDisplay
                tokens={applyFilters(tokens)}
                onRoomClick={handleRoomClick}
                onBookRoom={handleReserveToken}
                filters={filters}
              />
            )}
            </div>
          </div>
        </div>

        {/* Room Details Modal */}
        <RoomDetailsModal
          isOpen={isRoomModalOpen}
          onClose={() => setIsRoomModalOpen(false)}
          room={selectedRoom}
        />

        {/* Reservation Modal */}
        <ReservationModal
          isOpen={isReservationModalOpen}
          onClose={() => {
            setIsReservationModalOpen(false);
            setSelectedToken(null);
          }}
          token={selectedToken}
          onConfirmReservation={handleConfirmReservation}
          isProcessing={isReservationProcessing}
          userAddress={userAddress}
        />
      </div>

      {/* Footer con botones de acción */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                <span className="font-medium">{tokens.length}</span> tokens disponibles
              </div>
              {isLoadingTokens && (
                <div className="flex items-center space-x-2 text-blue-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                  <span className="text-sm">Cargando...</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  console.log('🔄 Botón de recargar tokens presionado');
                  console.log('📍 Hotel address:', hotel.address);
                  console.log('🔗 Wallet conectada:', isConnected);
                  
                  tokensLoadedRef.current = false;
                  setIsLoadingTokens(true);
                  
                  try {
                    console.log('🔄 Llamando a getHotelTokens...');
                    const hotelTokens = await getHotelTokens(hotel.address);
                    console.log('✅ Tokens recargados exitosamente:', hotelTokens);
                    console.log('📊 Cantidad de tokens:', hotelTokens.length);
                    
                    setTokens(hotelTokens);
                    tokensLoadedRef.current = true;
                  } catch (error) {
                    console.error('❌ Error recargando tokens:', error);
                    console.error('❌ Detalles del error:', error.message);
                  } finally {
                    setIsLoadingTokens(false);
                    console.log('✅ Proceso de recarga completado');
                  }
                }}
                disabled={isLoadingTokens}
                className="flex items-center space-x-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 ${isLoadingTokens ? 'animate-spin' : ''}`} />
                <span>{isLoadingTokens ? 'Cargando...' : 'Recargar Tokens'}</span>
              </Button>
              
              {process.env.NODE_ENV === 'development' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    console.log('🔍 Debugging contrato...');
                    debugContractConnection();
                  }}
                  className="flex items-center space-x-2"
                >
                  <AlertCircle className="h-4 w-4" />
                  <span>Debug</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
