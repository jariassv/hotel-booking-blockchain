'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { 
  Building2, 
  Shield, 
  Wallet, 
  Star, 
  Globe, 
  Lock,
  Zap,
  Users,
  Award,
  Heart
} from 'lucide-react';

export function FeaturesSection() {
  const features = [
    {
      icon: Building2,
      title: 'NFTs Únicos',
      description: 'Cada habitación es un token NFT único en la blockchain, garantizando autenticidad y propiedad exclusiva.',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      iconColor: 'text-purple-600 dark:text-purple-400'
    },
    {
      icon: Shield,
      title: 'Transparencia Total',
      description: 'Todas las transacciones y reservas son verificables en la blockchain de forma transparente y segura.',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600 dark:text-blue-400'
    },
    {
      icon: Wallet,
      title: 'Pagos Seguros',
      description: 'Pagos directos en ETH a través de MetaMask, sin intermediarios ni comisiones ocultas.',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600 dark:text-green-400'
    },
    {
      icon: Star,
      title: 'Calificación Verificada',
      description: 'Sistema de calificaciones verificadas en blockchain, imposible de manipular.',
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      iconColor: 'text-yellow-600 dark:text-yellow-400'
    },
    {
      icon: Globe,
      title: 'Global y Descentralizado',
      description: 'Acceso global sin restricciones geográficas, operado de forma descentralizada.',
      color: 'from-indigo-500 to-purple-500',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
      iconColor: 'text-indigo-600 dark:text-indigo-400'
    },
    {
      icon: Lock,
      title: 'Seguridad Máxima',
      description: 'Protección criptográfica de nivel militar para todas las transacciones y datos.',
      color: 'from-red-500 to-pink-500',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      iconColor: 'text-red-600 dark:text-red-400'
    },
    {
      icon: Zap,
      title: 'Transacciones Rápidas',
      description: 'Confirmaciones instantáneas y transacciones procesadas en segundos.',
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-50 dark:bg-cyan-900/20',
      iconColor: 'text-cyan-600 dark:text-cyan-400'
    },
    {
      icon: Users,
      title: 'Comunidad Global',
      description: 'Conecta con viajeros de todo el mundo en una plataforma descentralizada.',
      color: 'from-teal-500 to-green-500',
      bgColor: 'bg-teal-50 dark:bg-teal-900/20',
      iconColor: 'text-teal-600 dark:text-teal-400'
    },
    {
      icon: Award,
      title: 'Beneficios Exclusivos',
      description: 'Acceso a beneficios únicos y recompensas por ser propietario de NFTs hoteleros.',
      color: 'from-amber-500 to-yellow-500',
      bgColor: 'bg-amber-50 dark:bg-amber-900/20',
      iconColor: 'text-amber-600 dark:text-amber-400'
    }
  ];

  return (
    <section id="features" className="py-12 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            ¿Por qué elegir nuestro sistema?
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            La primera plataforma de reservas hoteleras basada en blockchain. 
            Experimenta el futuro del turismo con tecnología descentralizada.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-lg bg-white dark:bg-slate-800">
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className={`h-8 w-8 ${feature.iconColor}`} />
                  </div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <Card className="max-w-4xl mx-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 shadow-2xl">
            <CardContent className="p-8">
              <div className="flex items-center justify-center mb-4">
                <Heart className="h-12 w-12 text-white/80" />
              </div>
              <h3 className="text-2xl font-bold mb-4">
                ¿Listo para el futuro del turismo?
              </h3>
              <p className="text-lg text-white/90 mb-6 max-w-2xl mx-auto">
                Únete a la revolución blockchain y experimenta reservas hoteleras 
                como nunca antes. Cada habitación es una experiencia única.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-white/90 transition-colors">
                  Explorar Hoteles
                </button>
                <button className="border-2 border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors">
                  Aprender Más
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
