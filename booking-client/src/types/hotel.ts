export interface HotelLocation {
  city: string;
  country: string;
  address: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface HotelContact {
  phone: string;
  email: string;
  website?: string;
}

export interface HotelAmenity {
  id: string;
  name: string;
  icon?: string;
  category: 'general' | 'room' | 'service' | 'recreation';
}

export interface HotelPolicies {
  checkIn: string;
  checkOut: string;
  cancellation: string;
  pets: boolean;
  smoking: boolean;
  children: string;
}

export interface HotelDetails {
  id: string;
  address: string;
  name: string;
  description: string;
  category: string;
  starRating: number;
  priceRange: string;
  location: HotelLocation;
  contact: HotelContact;
  amenities: HotelAmenity[];
  policies: HotelPolicies;
  images: string[];
  rooms?: {
    id: string;
    type: string;
    capacity: number;
    price: number;
    amenities: string[];
  }[];
  createdAt: Date;
  updatedAt: Date;
}

// Amenities comunes
export const COMMON_AMENITIES: HotelAmenity[] = [
  { id: 'wifi', name: 'WiFi Gratuito', category: 'general' },
  { id: 'parking', name: 'Estacionamiento', category: 'general' },
  { id: 'pool', name: 'Piscina', category: 'recreation' },
  { id: 'gym', name: 'Gimnasio', category: 'recreation' },
  { id: 'spa', name: 'Spa', category: 'service' },
  { id: 'restaurant', name: 'Restaurante', category: 'service' },
  { id: 'bar', name: 'Bar', category: 'service' },
  { id: 'concierge', name: 'Conserjería', category: 'service' },
  { id: 'room-service', name: 'Servicio a la Habitación', category: 'service' },
  { id: 'laundry', name: 'Lavandería', category: 'service' },
  { id: 'business-center', name: 'Centro de Negocios', category: 'service' },
  { id: 'meeting-rooms', name: 'Salas de Reuniones', category: 'service' },
];

// Categorías de hoteles
export const HOTEL_CATEGORIES = [
  'Lujo',
  'Negocios',
  'Familiar',
  'Romántico',
  'Económico',
  'Boutique',
  'Resort',
  'Histórico',
] as const;

// Rangos de precios
export const PRICE_RANGES = [
  '$',
  '$$',
  '$$$',
  '$$$$',
] as const;

// Función para crear un hotel vacío
export function createEmptyHotelDetails(): HotelDetails {
  return {
    id: '',
    address: '',
    name: '',
    description: '',
    category: '',
    starRating: 0,
    priceRange: '',
    location: {
      city: '',
      country: '',
      address: '',
    },
    contact: {
      phone: '',
      email: '',
      website: '',
    },
    amenities: [],
    policies: {
      checkIn: '15:00',
      checkOut: '11:00',
      cancellation: 'Gratuita hasta 24h antes',
      pets: false,
      smoking: false,
      children: 'Bienvenidos',
    },
    images: [],
    rooms: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
