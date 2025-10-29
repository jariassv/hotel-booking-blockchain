'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { 
  X, 
  Calendar, 
  DollarSign, 
  Shield, 
  CheckCircle,
  AlertCircle,
  Loader2,
  Wallet,
  Star,
  Clock
} from 'lucide-react';

interface TokenDetails {
  tokenId: number;
  roomType: number;
  price: string;
  startDate: string;
  endDate: string;
  status: number;
  owner: string;
}

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: TokenDetails | null;
  onConfirmReservation: (tokenId: number, price: string) => Promise<void>;
  isProcessing: boolean;
  userAddress?: string;
}

const ROOM_TYPES = {
  0: 'Standard',
  1: 'Deluxe', 
  2: 'Suite'
};

const STATUS_INFO = {
  0: { label: 'Disponible', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  1: { label: 'Reservado', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  2: { label: 'En Uso', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  3: { label: 'Finalizado', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
  4: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: AlertCircle },
  5: { label: 'Expirado', color: 'bg-purple-100 text-purple-800', icon: AlertCircle }
};

export function ReservationModal({ 
  isOpen, 
  onClose, 
  token, 
  onConfirmReservation, 
  isProcessing,
  userAddress 
}: ReservationModalProps) {
  const [step, setStep] = useState<'details' | 'confirmation' | 'processing' | 'success' | 'error'>('details');
  const [error, setError] = useState<string>('');

  if (!isOpen || !token) return null;

  const roomTypeName = ROOM_TYPES[token.roomType as keyof typeof ROOM_TYPES];
  const statusInfo = STATUS_INFO[token.status as keyof typeof STATUS_INFO];
  const isAvailable = token.status === 0;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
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

  const handleReserve = async () => {
    if (!isAvailable) {
      setError('Esta habitación no está disponible para reserva');
      return;
    }

    setStep('confirmation');
  };

  const handleConfirmReservation = async () => {
    try {
      setStep('processing');
      setError('');
      
      await onConfirmReservation(token.tokenId, token.price);
      
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Error al procesar la reserva');
      setStep('error');
    }
  };

  const handleClose = () => {
    setStep('details');
    setError('');
    onClose();
  };

  const getStepContent = () => {
    switch (step) {
      case 'details':
        return (
          <div className="space-y-6">
            {/* Token Info */}
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Token #{token.tokenId}
                </h3>
                <Badge className={statusInfo.color}>
                  {statusInfo.label}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Tipo:</span>
                  <span className="ml-2 font-medium text-slate-900 dark:text-white">{roomTypeName}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Precio:</span>
                  <span className="ml-2 font-medium text-slate-900 dark:text-white">{formatPrice(token.price)}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Check-in:</span>
                  <span className="ml-2 font-medium text-slate-900 dark:text-white">{formatDate(token.startDate)}</span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Check-out:</span>
                  <span className="ml-2 font-medium text-slate-900 dark:text-white">{formatDate(token.endDate)}</span>
                </div>
              </div>
            </div>

            {/* User Info */}
            {userAddress && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Wallet className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Tu Wallet</span>
                </div>
                <p className="text-sm text-blue-700 dark:text-blue-300 font-mono">
                  {userAddress.slice(0, 6)}...{userAddress.slice(-4)}
                </p>
              </div>
            )}

            {/* Availability Check */}
            {!isAvailable && (
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-800 dark:text-red-200 font-medium">
                    Esta habitación no está disponible
                  </span>
                </div>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  El token ya ha sido reservado o no está disponible para reserva.
                </p>
            </div>
            )}
          </div>
        );

      case 'confirmation':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                Confirmar Reserva
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Estás a punto de reservar esta habitación con tecnología blockchain
              </p>
            </div>

            {/* Reservation Summary */}
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Habitación:</span>
                <span className="font-medium text-slate-900 dark:text-white">{roomTypeName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Token ID:</span>
                <span className="font-medium text-slate-900 dark:text-white">#{token.tokenId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Precio:</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{formatPrice(token.price)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Fechas:</span>
                <span className="font-medium text-slate-900 dark:text-white text-sm">
                  {formatDate(token.startDate)} - {formatDate(token.endDate)}
                </span>
              </div>
            </div>

            {/* Blockchain Info */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Blockchain NFT</span>
              </div>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Esta reserva se registrará como un NFT único en la blockchain, garantizando la autenticidad y propiedad de tu reserva.
              </p>
            </div>
          </div>
        );

      case 'processing':
        return (
          <div className="text-center py-8">
            <div className="relative">
              <Loader2 className="h-16 w-16 text-blue-600 mx-auto animate-spin" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-4 mb-2">
              Procesando Reserva
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Transfiriendo token NFT a tu wallet...
            </p>
            <div className="mt-4 flex justify-center space-x-2 text-xs text-slate-400">
              <div className="animate-pulse">🔗</div>
              <div className="animate-pulse">⛓️</div>
              <div className="animate-pulse">🔗</div>
            </div>
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              ¡Reserva Confirmada!
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Tu habitación ha sido reservada exitosamente
            </p>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <p className="text-sm text-green-800 dark:text-green-200">
                Token #{token.tokenId} transferido a tu wallet
              </p>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Error en la Reserva
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {error || 'Ocurrió un error al procesar tu reserva'}
            </p>
            <Button onClick={() => setStep('details')} variant="outline">
              Intentar de Nuevo
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  const getFooterButtons = () => {
    switch (step) {
      case 'details':
        return (
          <div className="flex space-x-3">
            <Button variant="outline" onClick={handleClose} className="flex-1">
              Cancelar
            </Button>
            <Button 
              onClick={handleReserve} 
              disabled={!isAvailable}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isAvailable ? 'Reservar' : 'No Disponible'}
            </Button>
          </div>
        );

      case 'confirmation':
        return (
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => setStep('details')} className="flex-1">
              Volver
            </Button>
            <Button 
              onClick={handleConfirmReservation}
              className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
            >
              Confirmar Reserva
            </Button>
          </div>
        );

      case 'processing':
        return (
          <div className="text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Por favor, no cierres esta ventana...
            </p>
          </div>
        );

      case 'success':
        return (
          <div className="flex space-x-3">
            <Button onClick={handleClose} className="flex-1">
              Cerrar
            </Button>
          </div>
        );

      case 'error':
        return (
          <div className="flex space-x-3">
            <Button variant="outline" onClick={handleClose} className="flex-1">
              Cerrar
            </Button>
            <Button onClick={() => setStep('details')} className="flex-1">
              Reintentar
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-white dark:bg-slate-800 shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">
            {step === 'details' && 'Detalles de la Reserva'}
            {step === 'confirmation' && 'Confirmar Reserva'}
            {step === 'processing' && 'Procesando...'}
            {step === 'success' && 'Reserva Exitosa'}
            {step === 'error' && 'Error en la Reserva'}
          </CardTitle>
          {step !== 'processing' && (
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </CardHeader>
        
        <CardContent className="space-y-6">
          {getStepContent()}
          
          {getFooterButtons()}
        </CardContent>
      </Card>
    </div>
  );
}
