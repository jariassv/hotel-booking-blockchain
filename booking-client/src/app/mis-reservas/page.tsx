'use client';

import { useState } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { useCheckIn } from '@/hooks/useCheckIn';
import { useUserTokensSimple } from '@/hooks/useUserTokensSimple';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { 
  Calendar, 
  MapPin, 
  Star, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  User,
  Wallet,
  ArrowLeft,
  RefreshCw,
  LogIn,
  XCircle,
  LogOut,
  Building,
  Bed,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Waves,
  UtensilsCrossed,
  Shield,
  CreditCard,
  Phone,
  Mail,
  Globe,
  Navigation
} from 'lucide-react';
import Link from 'next/link';

const ROOM_TYPES = {
  0: 'Standard',
  1: 'Deluxe', 
  2: 'Suite'
};

const STATUS_INFO = {
  0: { label: 'Disponible', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  1: { label: 'Reservado', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  2: { label: 'En Uso', color: 'bg-blue-100 text-blue-800', icon: User },
  3: { label: 'Finalizado', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
  4: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: AlertCircle },
  5: { label: 'Expirado', color: 'bg-purple-100 text-purple-800', icon: AlertCircle }
};

export default function MisReservasPage() {
  const { isConnected, address } = useEthersConnection();
  const { checkIn, checkOut, cancelReservation, isProcessing } = useCheckIn();
  const { userTokens, isLoading, error, loadUserTokens, refreshTokens } = useUserTokensSimple();

  // Cargar tokens solo cuando se haga clic en el botón
  // No usar useEffect para evitar bucles infinitos

  const formatDate = (dateInput: string | number) => {
    // Si ya es una fecha formateada (string), convertirla a Date
    if (typeof dateInput === 'string') {
      const date = new Date(dateInput);
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    
    // Si es un timestamp (number), convertirlo
    const date = new Date(dateInput * 1000);
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price);
    return `${numPrice.toFixed(3)} ETH`;
  };

  const canCheckIn = (token: any) => {
    const now = Math.floor(Date.now() / 1000);
    
    // Convertir startDate a timestamp si es necesario
    let startDateTimestamp = token.startDate;
    if (typeof token.startDate === 'string') {
      // Si es una fecha formateada como "2025-10-25", convertirla
      startDateTimestamp = Math.floor(new Date(token.startDate).getTime() / 1000);
    } else if (token.startDate < 1000000000) {
      // Si es un número pequeño, podría ser días desde epoch
      startDateTimestamp = token.startDate * 24 * 60 * 60;
    }
    
    const canCheckInResult = token.status === 1 && now >= startDateTimestamp;
    
    console.log('🔍 canCheckIn debug:', {
      tokenId: token.tokenId,
      status: token.status,
      now: now,
      startDate: token.startDate,
      startDateTimestamp: startDateTimestamp,
      startDateFormatted: new Date(startDateTimestamp * 1000).toLocaleString(),
      canCheckIn: canCheckInResult,
      reason: canCheckInResult ? 'Puede hacer check-in' : `Status: ${token.status}, Fecha check-in: ${new Date(startDateTimestamp * 1000).toLocaleString()}`
    });
    
    return canCheckInResult; // Reservado y fecha de check-in llegó
  };

  const canCheckOut = (token: any) => {
    const now = Math.floor(Date.now() / 1000);
    
    // Convertir endDate a timestamp si es necesario
    let endDateTimestamp = token.endDate;
    if (typeof token.endDate === 'string') {
      // Si es una fecha formateada como "2025-10-26", convertirla
      endDateTimestamp = Math.floor(new Date(token.endDate).getTime() / 1000);
    } else if (token.endDate < 1000000000) {
      // Si es un número pequeño, podría ser días desde epoch
      endDateTimestamp = token.endDate * 24 * 60 * 60;
    }
    
    const canCheckOutResult = token.status === 2 && now >= endDateTimestamp;
    
    console.log('🔍 canCheckOut debug:', {
      tokenId: token.tokenId,
      status: token.status,
      now: now,
      endDate: token.endDate,
      endDateTimestamp: endDateTimestamp,
      endDateFormatted: new Date(endDateTimestamp * 1000).toLocaleString(),
      canCheckOut: canCheckOutResult,
      reason: canCheckOutResult ? 'Puede hacer check-out' : `Status: ${token.status}, Fecha check-out: ${new Date(endDateTimestamp * 1000).toLocaleString()}`
    });
    
    return canCheckOutResult; // En Uso y fecha de check-out llegó
  };

  const canCancel = (token: any) => {
    const now = Math.floor(Date.now() / 1000);
    
    // Convertir startDate a timestamp si es necesario
    let startDateTimestamp = token.startDate;
    if (typeof token.startDate === 'string') {
      // Si es una fecha formateada como "2025-10-25", convertirla
      startDateTimestamp = Math.floor(new Date(token.startDate).getTime() / 1000);
    } else if (token.startDate < 1000000000) {
      // Si es un número pequeño, podría ser días desde epoch
      startDateTimestamp = token.startDate * 24 * 60 * 60;
    }
    
    const canCancelResult = token.status === 1 && now < startDateTimestamp;
    
    console.log('🔍 canCancel debug:', {
      tokenId: token.tokenId,
      status: token.status,
      now: now,
      startDate: token.startDate,
      startDateTimestamp: startDateTimestamp,
      startDateFormatted: new Date(startDateTimestamp * 1000).toLocaleString(),
      canCancel: canCancelResult,
      reason: canCancelResult ? 'Puede cancelar' : `Status: ${token.status}, Fecha check-in: ${new Date(startDateTimestamp * 1000).toLocaleString()}`
    });
    
    return canCancelResult; // Reservado y antes del check-in
  };

  const handleCheckIn = async (tokenId: number) => {
    try {
      await checkIn(tokenId);
      await refreshTokens();
    } catch (error) {
      console.error('Error en check-in:', error);
    }
  };

  const handleCheckOut = async (tokenId: number) => {
    try {
      await checkOut(tokenId);
      await refreshTokens();
    } catch (error) {
      console.error('Error en check-out:', error);
    }
  };

  const handleCancel = async (tokenId: number) => {
    try {
      await cancelReservation(tokenId);
      await refreshTokens();
    } catch (error) {
      console.error('Error en cancelación:', error);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4 py-12">
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wallet className="h-6 w-6 text-blue-500" />
                <span>Wallet no conectada</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Necesitas conectar tu wallet para ver tus reservas.
              </p>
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
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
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
              
              <div className="flex items-center space-x-2 text-sm">
                <User className="h-4 w-4 text-blue-300" />
                <span className="text-slate-300">
                  Mis Reservas
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 bg-green-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-green-500/30">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <Wallet className="h-4 w-4 text-green-400" />
                <span className="text-sm font-medium text-green-300">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Título y Estadísticas */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Mis Reservas
          </h1>
          <div className="mb-6">
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Gestiona tus reservas de hotel con tecnología blockchain
            </p>
          </div>
          
          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Total Reservas</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{userTokens.length}</p>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-xl">
                    <Building className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Reservas Activas</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{userTokens.filter(t => t.status === 1).length}</p>
                  </div>
                  <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-xl">
                    <Clock className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">En Uso</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{userTokens.filter(t => t.status === 2).length}</p>
                  </div>
                  <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-xl">
                    <User className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Completadas</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{userTokens.filter(t => t.status === 3).length}</p>
                  </div>
                  <div className="bg-purple-100 dark:bg-purple-900/20 p-3 rounded-xl">
                    <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Contenido Principal */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-12 max-w-2xl mx-auto">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-6"></div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                Cargando tus reservas...
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Esto puede tomar unos momentos
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-3xl p-12 max-w-2xl mx-auto">
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
              <h3 className="text-xl font-semibold text-red-900 dark:text-red-100 mb-2">
                Error al cargar reservas
              </h3>
              <p className="text-red-700 dark:text-red-300 mb-6">
                {error}
              </p>
              <Button 
                onClick={loadUserTokens}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Intentar de nuevo
              </Button>
            </div>
          </div>
        ) : userTokens.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-12 max-w-2xl mx-auto">
              <div className="text-8xl mb-6">🏨</div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                No tienes reservas
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
                Aún no has realizado ninguna reserva de hotel
              </p>
              <p className="text-slate-500 dark:text-slate-500 mb-8">
                Explora nuestros hoteles y haz tu primera reserva
              </p>
              <Link href="/">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3">
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Explorar Hoteles
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {userTokens.map((token) => {
              // Debug general del token
              const now = Math.floor(Date.now() / 1000);
              console.log('🔍 Token general debug:', {
                tokenId: token.tokenId,
                status: token.status,
                startDate: token.startDate,
                endDate: token.endDate,
                startDateFormatted: new Date(token.startDate * 1000).toLocaleString(),
                endDateFormatted: new Date(token.endDate * 1000).toLocaleString(),
                now: now,
                nowFormatted: new Date().toLocaleString(),
                // Comparaciones específicas
                isReserved: token.status === 1,
                isBeforeCheckIn: now < token.startDate,
                isAfterCheckIn: now >= token.startDate,
                isAfterCheckOut: now >= token.endDate,
                // Diferencia en días
                daysUntilCheckIn: Math.ceil((token.startDate - now) / (24 * 60 * 60)),
                daysUntilCheckOut: Math.ceil((token.endDate - now) / (24 * 60 * 60))
              });
              
              // Validar que el status existe en STATUS_INFO
              const statusKey = token.status as keyof typeof STATUS_INFO;
              const statusInfo = STATUS_INFO[statusKey] || STATUS_INFO[0]; // Fallback a 'Disponible'
              const StatusIcon = statusInfo.icon;
              
              // Debug de botones que deberían aparecer
              const shouldShowCheckIn = canCheckIn(token);
              const shouldShowCheckOut = canCheckOut(token);
              const shouldShowCancel = canCancel(token);
              
              console.log('🔍 Botones que deberían aparecer:', {
                tokenId: token.tokenId,
                shouldShowCheckIn,
                shouldShowCheckOut,
                shouldShowCancel,
                totalButtons: (shouldShowCheckIn ? 1 : 0) + (shouldShowCheckOut ? 1 : 0) + (shouldShowCancel ? 1 : 0)
              });
              
              return (
                <Card key={token.tokenId} className="overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500 border-0 bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
                  <CardContent className="p-0">
                    {/* Header Elegante */}
                    <div className="relative bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 text-white overflow-hidden">
                      {/* Patrón de fondo */}
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 via-blue-600/90 to-purple-600/90"></div>
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
                      
                      <div className="relative p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl border border-white/30">
                              <StatusIcon className="h-6 w-6" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold mb-1">
                                Reservación {token.hotelInfo?.name || `#${token.tokenId}`}
                              </h3>
                              <div className="flex items-center space-x-2">
                                <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 px-3 py-1 text-xs font-medium">
                                  {statusInfo.label}
                                </Badge>
                                <div className="text-blue-100 text-xs">
                                  {formatPrice(token.price)}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                              <p className="text-xl font-bold">{formatPrice(token.price)}</p>
                              <p className="text-blue-100 text-xs">Precio total</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Contenido Principal */}
                    <div className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Información del Hotel - 1 columna */}
                        <div className="space-y-4">
                          {token.hotelInfo && (
                            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                              <div className="flex items-start space-x-3">
                                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-lg shadow">
                                  <Building className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                                    {token.hotelInfo.name}
                                  </h4>
                                  <div className="space-y-1">
                                    <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                                      <MapPin className="h-4 w-4" />
                                      <span className="text-sm font-medium">{token.hotelInfo.location?.city}, {token.hotelInfo.location?.country}</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400">
                                      <Star className="h-4 w-4 text-yellow-500" />
                                      <span className="text-sm font-medium">{token.hotelInfo.starRating}/5 estrellas</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Fechas y Detalles */}
                          <div className="grid grid-cols-1 gap-3">
                            <div className="bg-white dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                              <div className="flex items-center space-x-2 mb-2">
                                <Calendar className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <h5 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Check-in</h5>
                              </div>
                              <p className="text-base font-medium text-slate-900 dark:text-white">
                                {formatDate(token.startDate)}
                              </p>
                            </div>
                            
                            <div className="bg-white dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                              <div className="flex items-center space-x-2 mb-2">
                                <Calendar className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <h5 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Check-out</h5>
                              </div>
                              <p className="text-base font-medium text-slate-900 dark:text-white">
                                {formatDate(token.endDate)}
                              </p>
                            </div>
                            
                            <div className="bg-white dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                              <div className="flex items-center space-x-2 mb-2">
                                <Bed className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <h5 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Habitación</h5>
                              </div>
                              <p className="text-base font-medium text-slate-900 dark:text-white">
                                {ROOM_TYPES[token.roomType as keyof typeof ROOM_TYPES]}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Panel de Acciones y Estado - 1 columna */}
                        <div className="space-y-4">
                          {/* Estado de la Reserva */}
                          <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                            <h5 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center text-sm">
                              <Clock className="h-4 w-4 mr-2 text-slate-600" />
                              Estado de la Reserva
                            </h5>
                            
                            <div className="space-y-2">
                              {/* Información de condiciones */}
                              <div className="bg-white dark:bg-slate-800/50 rounded-lg p-3 border border-slate-200 dark:border-slate-600">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Check-in:</span>
                                  <div className="flex items-center space-x-1">
                                    {shouldShowCheckIn ? (
                                      <div className="flex items-center space-x-1 text-green-600">
                                        <CheckCircle className="h-3 w-3" />
                                        <span className="text-xs font-medium">Sí</span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center space-x-1 text-slate-400">
                                        <Clock className="h-3 w-3" />
                                        <span className="text-xs">Esperando</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Cancelar:</span>
                                  <div className="flex items-center space-x-1">
                                    {shouldShowCancel ? (
                                      <div className="flex items-center space-x-1 text-orange-600">
                                        <AlertCircle className="h-3 w-3" />
                                        <span className="text-xs font-medium">Sí</span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center space-x-1 text-slate-400">
                                        <XCircle className="h-3 w-3" />
                                        <span className="text-xs">No</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Check-out:</span>
                                  <div className="flex items-center space-x-1">
                                    {shouldShowCheckOut ? (
                                      <div className="flex items-center space-x-1 text-blue-600">
                                        <LogOut className="h-3 w-3" />
                                        <span className="text-xs font-medium">Sí</span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center space-x-1 text-slate-400">
                                        <Clock className="h-3 w-3" />
                                        <span className="text-xs">No</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Acciones */}
                          <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                            <h5 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center text-sm">
                              <User className="h-4 w-4 mr-2 text-slate-600" />
                              Gestionar Reserva
                            </h5>
                            
                            <div className="space-y-2">
                              {canCheckIn(token) && (
                                <Button
                                  onClick={() => handleCheckIn(token.tokenId)}
                                  disabled={isProcessing}
                                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow hover:shadow-md transition-all duration-300 text-sm py-2"
                                >
                                  <LogIn className="h-4 w-4 mr-2" />
                                  {isProcessing ? 'Procesando...' : 'Check-in'}
                                </Button>
                              )}
                              
                              {canCheckOut(token) && (
                                <Button
                                  onClick={() => handleCheckOut(token.tokenId)}
                                  disabled={isProcessing}
                                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow hover:shadow-md transition-all duration-300 text-sm py-2"
                                >
                                  <LogOut className="h-4 w-4 mr-2" />
                                  {isProcessing ? 'Procesando...' : 'Check-out'}
                                </Button>
                              )}
                              
                              {canCancel(token) && (
                                <Button
                                  onClick={() => handleCancel(token.tokenId)}
                                  disabled={isProcessing}
                                  className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow hover:shadow-md transition-all duration-300 text-sm py-2"
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  {isProcessing ? 'Procesando...' : 'Cancelar'}
                                </Button>
                              )}
                              
                              {!shouldShowCheckIn && !shouldShowCheckOut && !shouldShowCancel && (
                                <div className="text-center py-3">
                                  <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
                                    <Clock className="h-6 w-6 text-slate-400 mx-auto mb-1" />
                                    <p className="text-slate-600 dark:text-slate-400 text-xs">
                                      No hay acciones disponibles
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        
        {/* Footer con botón de recargar */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-center">
            <Button 
              onClick={loadUserTokens}
              disabled={isLoading}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <RefreshCw className={`h-5 w-5 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Cargando...' : '🔄 Recargar Reservas'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
