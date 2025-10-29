'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { 
  Bed, 
  Calendar, 
  DollarSign, 
  Users, 
  ChevronDown, 
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react';

interface TokenDetails {
  tokenId: number;
  roomId: number;
  roomType: number;
  startDate: number;
  endDate: number;
  status: number;
  price: number;
  payer: string;
}

interface RoomTokensGroupProps {
  roomId: number;
  roomType: number;
  tokens: TokenDetails[];
}

const roomTypeNames = {
  0: 'Standard',
  1: 'Deluxe', 
  2: 'Suite'
};

const roomTypeColors = {
  0: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  1: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  2: 'bg-gold-100 text-gold-800 dark:bg-gold-900 dark:text-gold-200'
};

const statusConfig = {
  0: { 
    label: 'Disponible', 
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-600 dark:text-green-400'
  },
  1: { 
    label: 'Reservada', 
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    icon: Clock,
    iconColor: 'text-yellow-600 dark:text-yellow-400'
  },
  2: { 
    label: 'En Uso', 
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    icon: Users,
    iconColor: 'text-blue-600 dark:text-blue-400'
  },
  3: { 
    label: 'Finalizada', 
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
    icon: CheckCircle,
    iconColor: 'text-gray-600 dark:text-gray-400'
  },
  4: { 
    label: 'Cancelada', 
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    icon: XCircle,
    iconColor: 'text-red-600 dark:text-red-400'
  },
  5: { 
    label: 'Expirada', 
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    icon: AlertCircle,
    iconColor: 'text-orange-600 dark:text-orange-400'
  }
};

export function RoomTokensGroup({ roomId, roomType, tokens }: RoomTokensGroupProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAllTokens, setShowAllTokens] = useState(false);

  const availableTokens = tokens.filter(t => t.status === 0);
  const reservedTokens = tokens.filter(t => t.status === 1);
  const inUseTokens = tokens.filter(t => t.status === 2);
  const otherTokens = tokens.filter(t => t.status > 2);

  const displayedTokens = showAllTokens ? tokens : tokens.slice(0, 3);
  const hasMoreTokens = tokens.length > 3;

  const totalRevenue = tokens
    .filter(t => t.status >= 1) // Reservadas, en uso, finalizadas
    .reduce((sum, t) => sum + t.price, 0);

  const StatusIcon = statusConfig[0].icon;

  return (
    <Card className="mb-6 border-l-4 border-l-blue-500 shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Bed className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                Habitación {roomId}
              </CardTitle>
              <div className="flex items-center space-x-2 mt-1">
                <Badge className={roomTypeColors[roomType as keyof typeof roomTypeColors]}>
                  {roomTypeNames[roomType as keyof typeof roomTypeNames]}
                </Badge>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {tokens.length} token{tokens.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center justify-center space-x-1 mb-1">
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-800 dark:text-green-200">Disponibles</span>
            </div>
            <p className="text-2xl font-bold text-green-900 dark:text-green-100">
              {availableTokens.length}
            </p>
          </div>
          
          <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-center justify-center space-x-1 mb-1">
              <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Reservadas</span>
            </div>
            <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
              {reservedTokens.length}
            </p>
          </div>
          
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center justify-center space-x-1 mb-1">
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-800 dark:text-blue-200">En Uso</span>
            </div>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {inUseTokens.length}
            </p>
          </div>
          
          <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="flex items-center justify-center space-x-1 mb-1">
              <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-medium text-purple-800 dark:text-purple-200">Ingresos</span>
            </div>
            <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              {totalRevenue.toFixed(2)} ETH
            </p>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-3">
            {displayedTokens.map((token) => {
              const statusInfo = statusConfig[token.status as keyof typeof statusConfig] || statusConfig[0];
              const StatusIcon = statusInfo.icon;
              
              return (
                <div 
                  key={token.tokenId} 
                  className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                        <StatusIcon className={`h-4 w-4 ${statusInfo.iconColor}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Token #{token.tokenId}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center space-x-1 text-sm text-slate-600 dark:text-slate-400">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {new Date(token.startDate * 1000).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                              })} - {new Date(token.endDate * 1000).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="font-bold text-slate-900 dark:text-white">
                          {token.price.toFixed(3)} ETH
                        </span>
                      </div>
                      <Badge className={statusInfo.color}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                  </div>
                  
                  {token.payer !== '0x0000000000000000000000000000000000000000' && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                      <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                        <Users className="h-4 w-4" />
                        <span>Cliente:</span>
                        <span className="font-mono bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-xs">
                          {token.payer.slice(0, 6)}...{token.payer.slice(-4)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            
            {hasMoreTokens && (
              <div className="text-center pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllTokens(!showAllTokens)}
                  className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  {showAllTokens ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      Mostrar menos
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Ver {tokens.length - 3} tokens más
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
