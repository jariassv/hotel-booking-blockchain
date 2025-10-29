'use client';

import { useState } from 'react';
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { Button } from '@/components/button';
import { 
  Building2, 
  Star, 
  Shield, 
  Zap,
  ArrowRight,
  Play
} from 'lucide-react';

interface SearchFilters {
  query: string;
  location: string;
  category: string;
  priceRange: string;
  rating: string;
}

interface HeroSectionProps {
  onSearch: (filters: SearchFilters) => void;
  onClear: () => void;
  isLoading?: boolean;
}

export function HeroSection({ onSearch, onClear, isLoading = false }: HeroSectionProps) {
  const { isConnected } = useEthersConnection();
  const [showVideo, setShowVideo] = useState(false);


  return (
    <section className="relative py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100/20 to-purple-100/20"></div>
      </div>
      
      <div className="relative container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-full text-sm font-medium">
              <Shield className="h-4 w-4" />
              <span>Blockchain Powered</span>
            </div>

            {/* Main Heading */}
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white leading-tight">
                El futuro de las
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {' '}reservas hoteleras
                </span>
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                Reserva habitaciones únicas como NFTs en la blockchain. 
                Cada habitación es un token único con beneficios exclusivos y transparencia total.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                onClick={() => {
                  const hotelsSection = document.getElementById('hotels');
                  if (hotelsSection) {
                    hotelsSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                <Building2 className="h-5 w-5 mr-2" />
                Descubrir Hoteles NFT
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={() => setShowVideo(!showVideo)}
                className="border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold px-8 py-4 rounded-lg transition-all duration-200"
              >
                <Play className="h-5 w-5 mr-2" />
                Ver Demo
              </Button>
            </div>

          </div>

          {/* Right Column - Visual Showcase */}
          <div className="space-y-6">
            {/* Blockchain Technology Showcase */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-200 dark:border-slate-700">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Tecnología Blockchain
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  Cada reserva es un NFT único e inmutable
                </p>
              </div>
              
              {/* Blockchain Features */}
              <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <Shield className="h-6 w-6 text-green-500 mx-auto mb-2" />
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300">Seguro</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <Zap className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300">Rápido</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <Star className="h-6 w-6 text-purple-500 mx-auto mb-2" />
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300">Único</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <Building2 className="h-6 w-6 text-orange-500 mx-auto mb-2" />
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300">Verificado</div>
                  </div>
                </div>
              </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center space-x-6 text-slate-500 dark:text-slate-400">
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span className="text-sm font-medium">Blockchain Seguro</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span className="text-sm font-medium">NFT Únicos</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5" />
                <span className="text-sm font-medium">Transparente</span>
              </div>
            </div>
          </div>
        </div>

        {/* Video Modal */}
        {showVideo && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-4xl w-full">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Demo del Sistema
                </h3>
                <Button
                  variant="ghost"
                  onClick={() => setShowVideo(false)}
                  className="text-slate-500 hover:text-slate-700"
                >
                  ✕
                </Button>
              </div>
              <div className="aspect-video bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Play className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">
                    Video demo próximamente
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
