'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardStatsSimple } from '@/components/DashboardStatsSimple';
import { HotelRegistrationModalSimple } from '@/components/HotelRegistrationModalSimple';
import { useAllHotels } from '@/hooks/useAllHotels';
import Link from 'next/link';
import { ArrowRight, Building2, Hotel, Key, BarChart3 } from 'lucide-react';

export default function AdminDashboard() {
  const { hotels, refetch } = useAllHotels();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Panel de Administración
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Gestiona hoteles, habitaciones, tokens y supervisa el sistema completo
            </p>
          </div>
          <HotelRegistrationModalSimple onSuccess={() => refetch()} />
        </div>

        {/* Stats Grid */}
        <div className="mb-8">
          <DashboardStatsSimple />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/hotels">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Gestionar Hoteles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Administra todos los hoteles registrados en el sistema
                </p>
                <div className="flex items-center text-blue-600">
                  Acceder <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/rooms">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hotel className="h-5 w-5" />
                  Gestionar Habitaciones
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Crea y administra habitaciones de hoteles
                </p>
                <div className="flex items-center text-blue-600">
                  Acceder <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/tokens">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Gestionar Tokens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Supervisa y gestiona tokens NFT del sistema
                </p>
                <div className="flex items-center text-blue-600">
                  Acceder <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/analytics">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Reportes y análisis del sistema
                </p>
                <div className="flex items-center text-blue-600">
                  Acceder <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
