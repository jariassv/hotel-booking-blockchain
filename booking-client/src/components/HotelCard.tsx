'use client';

import { HotelDetails } from '@/types/hotel';
import { Card, CardContent, CardHeader } from '@/components/card';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { 
  MapPin, 
  Star, 
  Phone, 
  Mail, 
  Globe,
  Building2,
  Users,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Sparkles
} from 'lucide-react';

interface HotelCardProps {
  hotel: HotelDetails;
  onViewDetails?: () => void;
}

export function HotelCard({ hotel, onViewDetails }: HotelCardProps) {
  const getAmenityIcon = (amenityId: string) => {
    switch (amenityId) {
      case 'wifi':
        return <Wifi className="h-4 w-4" />;
      case 'parking':
        return <Car className="h-4 w-4" />;
      case 'restaurant':
        return <Coffee className="h-4 w-4" />;
      case 'gym':
        return <Dumbbell className="h-4 w-4" />;
      case 'spa':
        return <Sparkles className="h-4 w-4" />;
      default:
        return <Building2 className="h-4 w-4" />;
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300 dark:text-gray-600'
        }`}
      />
    ));
  };

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-lg bg-white dark:bg-slate-800">
      <CardHeader className="p-0">
        {/* Hotel Image */}
        <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600 rounded-t-lg overflow-hidden">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute top-4 right-4">
            <Badge className="bg-white/90 text-slate-900 font-semibold">
              {hotel.priceRange}
            </Badge>
          </div>
          <div className="absolute bottom-4 left-4 text-white">
            <div className="flex items-center space-x-1 mb-1">
              {renderStars(hotel.starRating)}
            </div>
            <p className="text-sm opacity-90">{hotel.category}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Hotel Info */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
            {hotel.name}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-3 line-clamp-2">
            {hotel.description}
          </p>
          
          {/* Location */}
          {hotel.location && (
            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 mb-3">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">
                {hotel.location.city}, {hotel.location.country}
              </span>
            </div>
          )}
        </div>

        {/* Amenities */}
        {hotel.amenities && hotel.amenities.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {hotel.amenities.slice(0, 4).map((amenity, index) => {
                // Handle both string amenities and object amenities
                const amenityId = typeof amenity === 'string' ? amenity : amenity.id;
                const amenityName = typeof amenity === 'string' ? amenity : amenity.name;
                
                return (
                  <div
                    key={typeof amenity === 'string' ? amenity : amenity.id || index}
                    className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full text-xs"
                  >
                    {getAmenityIcon(amenityId)}
                    <span className="text-slate-600 dark:text-slate-300">
                      {amenityName}
                    </span>
                  </div>
                );
              })}
              {hotel.amenities.length > 4 && (
                <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full text-xs">
                  <span className="text-slate-600 dark:text-slate-300">
                    +{hotel.amenities.length - 4} más
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contact Info */}
        <div className="mb-4 space-y-2">
          {hotel.contact?.phone && (
            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
              <Phone className="h-4 w-4" />
              <span className="text-sm">{hotel.contact.phone}</span>
            </div>
          )}
          {hotel.contact?.email && (
            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
              <Mail className="h-4 w-4" />
              <span className="text-sm">{hotel.contact.email}</span>
            </div>
          )}
          {hotel.contact?.website && (
            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
              <Globe className="h-4 w-4" />
              <span className="text-sm">{hotel.contact.website}</span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <Button
          onClick={onViewDetails}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Ver Detalles
        </Button>
      </CardContent>
    </Card>
  );
}