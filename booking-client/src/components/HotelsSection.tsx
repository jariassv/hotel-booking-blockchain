'use client';

import { useState } from 'react';
import { useHotels } from '@/hooks/useHotels';
import { HotelCard } from '@/components/HotelCard';
import { Button } from '@/components/button';
import { 
  Building2, 
  AlertCircle, 
  RefreshCw,
  Filter,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Star,
  MapPin,
  DollarSign,
  Users,
  Calendar
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select';
import { Badge } from '@/components/badge';

interface SearchFilters {
  query: string;
  location: string;
  category: string;
  priceRange: string;
  rating: string;
}

interface AdvancedSearchFilters {
  query: string;
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  priceRange: {
    min: number;
    max: number;
  };
  starRating: number[];
  amenities: string[];
  category: string;
}

interface HotelsSectionProps {
  searchFilters: SearchFilters | AdvancedSearchFilters;
  onHotelClick: (hotelId: string) => void;
}

export function HotelsSection({ searchFilters, onHotelClick }: HotelsSectionProps) {
  const { hotels, isLoading, error, refetch } = useHotels();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'price'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Helper function to check if filters are advanced
  const isAdvancedFilters = (filters: any): filters is AdvancedSearchFilters => {
    return 'amenities' in filters && Array.isArray(filters.amenities);
  };

  // Filter hotels based on search criteria
  const filteredHotels = hotels.filter(hotel => {
    // Basic filters (compatible with both types)
    const matchesQuery = !searchFilters.query || 
      hotel.name.toLowerCase().includes(searchFilters.query.toLowerCase()) ||
      hotel.description.toLowerCase().includes(searchFilters.query.toLowerCase());
    
    const matchesLocation = !searchFilters.location ||
      hotel.location.city.toLowerCase().includes(searchFilters.location.toLowerCase()) ||
      hotel.location.country.toLowerCase().includes(searchFilters.location.toLowerCase());
    
    const matchesCategory = !searchFilters.category || 
      hotel.category === searchFilters.category;

    // Handle price range based on filter type
    let matchesPriceRange = true;
    if (isAdvancedFilters(searchFilters)) {
      // Advanced price range
      const hotelPrice = parseFloat(hotel.priceRange.replace('$', '').replace('$$', '2').replace('$$$', '3').replace('$$$$', '4'));
      matchesPriceRange = hotelPrice >= searchFilters.priceRange.min && hotelPrice <= searchFilters.priceRange.max;
    } else {
      // Basic price range
      matchesPriceRange = !searchFilters.priceRange || 
        hotel.priceRange === searchFilters.priceRange;
    }

    // Handle rating based on filter type
    let matchesRating = true;
    if (isAdvancedFilters(searchFilters)) {
      // Advanced rating (array of ratings)
      matchesRating = searchFilters.starRating.length === 0 || 
        searchFilters.starRating.includes(hotel.starRating);
    } else {
      // Basic rating
      matchesRating = !searchFilters.rating || 
        hotel.starRating >= parseInt(searchFilters.rating);
    }

    // Advanced filters (only if using advanced search)
    let matchesAmenities = true;
    if (isAdvancedFilters(searchFilters) && searchFilters.amenities.length > 0) {
      matchesAmenities = searchFilters.amenities.every(amenity => 
        hotel.amenities.some(hotelAmenity => 
          typeof hotelAmenity === 'string' 
            ? hotelAmenity.toLowerCase().includes(amenity.toLowerCase())
            : hotelAmenity.name?.toLowerCase().includes(amenity.toLowerCase())
        )
      );
    }

    return matchesQuery && matchesLocation && matchesCategory && matchesPriceRange && matchesRating && matchesAmenities;
  });

  // Sort hotels
  const sortedHotels = [...filteredHotels].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'rating':
        comparison = a.starRating - b.starRating;
        break;
      case 'price':
        comparison = a.priceRange.localeCompare(b.priceRange);
        break;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSortChange = (value: string) => {
    const [field, order] = value.split('-');
    setSortBy(field as 'name' | 'rating' | 'price');
    setSortOrder(order as 'asc' | 'desc');
  };

  if (isLoading) {
    return (
      <section id="hotels" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400 text-lg">Cargando hoteles...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="hotels" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 dark:text-red-400 text-lg mb-4">Error: {error}</p>
            <Button 
              onClick={() => refetch()} 
              variant="outline" 
              className="flex items-center space-x-2 mx-auto"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reintentar</span>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="hotels" className="py-12">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 space-y-4 lg:space-y-0">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Explora Nuestros Hoteles
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Descubre experiencias únicas con tecnología blockchain
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">
              {sortedHotels.length} opciones disponibles
            </p>
            
            
            {/* Active Filters Display */}
            {isAdvancedFilters(searchFilters) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {searchFilters.query && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <span>Búsqueda: "{searchFilters.query}"</span>
                  </Badge>
                )}
                {searchFilters.location && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span>{searchFilters.location}</span>
                  </Badge>
                )}
                {searchFilters.category && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <span>{searchFilters.category}</span>
                  </Badge>
                )}
                {searchFilters.priceRange.max < 1000 && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <DollarSign className="h-3 w-3" />
                    <span>{searchFilters.priceRange.min}-{searchFilters.priceRange.max} ETH</span>
                  </Badge>
                )}
                {searchFilters.starRating.length > 0 && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Star className="h-3 w-3" />
                    <span>{searchFilters.starRating.join(', ')} estrellas</span>
                  </Badge>
                )}
                {searchFilters.amenities.length > 0 && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <span>{searchFilters.amenities.length} comodidades</span>
                  </Badge>
                )}
                {searchFilters.guests > 1 && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Users className="h-3 w-3" />
                    <span>{searchFilters.guests} huéspedes</span>
                  </Badge>
                )}
                {searchFilters.rooms > 1 && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <span>{searchFilters.rooms} habitaciones</span>
                  </Badge>
                )}
                {searchFilters.checkIn && (
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3" />
                    <span>Check-in: {new Date(searchFilters.checkIn).toLocaleDateString()}</span>
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            
            {/* Sort */}
            <Select value={`${sortBy}-${sortOrder}`} onValueChange={handleSortChange}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Nombre A-Z</SelectItem>
                <SelectItem value="name-desc">Nombre Z-A</SelectItem>
                <SelectItem value="rating-desc">Mejor Calificación</SelectItem>
                <SelectItem value="rating-asc">Menor Calificación</SelectItem>
                <SelectItem value="price-asc">Precio Menor</SelectItem>
                <SelectItem value="price-desc">Precio Mayor</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode */}
            <div className="flex border border-slate-300 dark:border-slate-600 rounded-lg">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Hotels Grid/List */}
            {sortedHotels.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">
                  No hay hoteles que coincidan con tu búsqueda
                </p>
                <p className="text-slate-500 dark:text-slate-500 text-sm">
                  Prueba con otros criterios o explora nuestros hoteles destacados
                </p>
              </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          }>
            {sortedHotels.map((hotel, index) => (
              <HotelCard
                key={hotel.id || index}
                hotel={hotel}
                onViewDetails={() => onHotelClick(hotel.id)}
              />
            ))}
          </div>
        )}

            {/* Load More Button */}
            {sortedHotels.length > 0 && (
              <div className="text-center mt-12">
                <Button
                  variant="outline"
                  size="lg"
                  className="px-8 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Descubrir Más Hoteles
                </Button>
              </div>
            )}
      </div>
    </section>
  );
}
