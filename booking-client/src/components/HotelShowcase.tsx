'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { 
  Star, 
  MapPin, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  Zap,
  Globe,
  Heart
} from 'lucide-react';
import { useHotels } from '@/hooks/useHotels';

export function HotelShowcase() {
  const { hotels, isLoading } = useHotels();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Obtener hoteles destacados (los primeros 3)
  const featuredHotels = hotels.slice(0, 3);

  // Auto-play del carrusel
  useEffect(() => {
    if (!isAutoPlaying || featuredHotels.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredHotels.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, featuredHotels.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredHotels.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredHotels.length) % featuredHotels.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-slate-300 dark:bg-slate-700 rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-96 mx-auto mb-8"></div>
              <div className="h-96 bg-slate-300 dark:bg-slate-700 rounded-lg"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (featuredHotels.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 shadow-xl">
              <div className="text-6xl mb-4">🏨</div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Hoteles Destacados
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Próximamente tendremos hoteles increíbles para mostrarte
              </p>
              <div className="flex justify-center space-x-4">
                <div className="flex items-center space-x-2 text-slate-500">
                  <Shield className="h-5 w-5" />
                  <span>Seguro</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-500">
                  <Zap className="h-5 w-5" />
                  <span>Rápido</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-500">
                  <Globe className="h-5 w-5" />
                  <span>Global</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const currentHotel = featuredHotels[currentIndex];

  return (
    <section className="py-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Hoteles Destacados
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Descubre los mejores hoteles con tecnología blockchain
          </p>
        </div>

        <div className="relative">
          {/* Hotel Card */}
          <Card className="overflow-hidden shadow-2xl border-0 bg-white dark:bg-slate-800">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* Imagen del Hotel */}
              <div className="relative h-96 lg:h-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">🏨</div>
                    <h3 className="text-2xl font-bold">{currentHotel.name}</h3>
                    <p className="text-blue-100">{currentHotel.location.city}, {currentHotel.location.country}</p>
                  </div>
                </div>
                
                {/* Overlay con información */}
                <div className="absolute top-4 left-4">
                  <Badge className="bg-white/20 text-white border-white/30">
                    Destacado
                  </Badge>
                </div>
                
                <div className="absolute top-4 right-4">
                  <div className="flex items-center space-x-1 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-white font-semibold">{currentHotel.starRating}</span>
                  </div>
                </div>
              </div>

              {/* Información del Hotel */}
              <CardContent className="p-8">
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-4">
                      <MapPin className="h-5 w-5 text-slate-500" />
                      <span className="text-slate-600 dark:text-slate-400">
                        {currentHotel.location.city}, {currentHotel.location.country}
                      </span>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                      {currentHotel.name}
                    </h3>
                    
                    <p className="text-slate-600 dark:text-slate-400 mb-6 line-clamp-3">
                      {currentHotel.description}
                    </p>

                    {/* Amenities */}
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                        Comodidades destacadas
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {currentHotel.amenities?.slice(0, 4).map((amenity, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {typeof amenity === 'string' ? amenity : amenity.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">
                        {currentHotel.priceRange}
                      </div>
                      <div className="text-sm text-slate-500">por noche</div>
                    </div>
                    
                    <Button 
                      size="lg" 
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      Ver Detalles
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>

          {/* Controles del Carrusel */}
          {featuredHotels.length > 1 && (
            <>
              {/* Botones de navegación */}
              <Button
                variant="outline"
                size="sm"
                onClick={prevSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={nextSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              {/* Indicadores */}
              <div className="flex justify-center space-x-2 mt-6">
                {featuredHotels.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentIndex
                        ? 'bg-blue-600 scale-125'
                        : 'bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Características destacadas */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Reservas Seguras
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Tecnología blockchain para transacciones seguras y transparentes
            </p>
          </div>

          <div className="text-center">
            <div className="bg-green-100 dark:bg-green-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Zap className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Reservas Instantáneas
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Confirma tu reserva al instante con tokens NFT únicos
            </p>
          </div>

          <div className="text-center">
            <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Globe className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Acceso Global
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Reserva en hoteles de todo el mundo con una sola plataforma
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
