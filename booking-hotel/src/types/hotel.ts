export interface HotelLocation {
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
}

export interface HotelContact {
  phone: string;
  email: string;
  website?: string;
}

export interface HotelAmenity {
  id: string;
  name: string;
  icon: string;
  category: 'basic' | 'comfort' | 'luxury' | 'business' | 'recreation';
}

export interface HotelPolicies {
  checkIn: string;
  checkOut: string;
  cancellationPolicy?: string;
  petPolicy?: string;
  smokingPolicy?: string;
}

export interface HotelDetails {
  address: string;
  name: string;
  description: string;
  shortDescription?: string;
  location: HotelLocation;
  contact: HotelContact;
  category: 'budget' | 'standard' | 'luxury' | 'boutique' | 'resort';
  starRating: number;
  priceRange: 'budget' | 'medium' | 'high' | 'luxury';
  amenities: HotelAmenity[];
  policies: HotelPolicies;
  ipfsHash?: string;
  verified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const COMMON_AMENITIES: HotelAmenity[] = [
  // Básicas
  { id: 'wifi', name: 'WiFi Gratuito', icon: '📶', category: 'basic' },
  { id: 'parking', name: 'Estacionamiento', icon: '🅿️', category: 'basic' },
  { id: 'air_conditioning', name: 'Aire Acondicionado', icon: '❄️', category: 'basic' },
  { id: 'heating', name: 'Calefacción', icon: '🔥', category: 'basic' },
  { id: 'elevator', name: 'Ascensor', icon: '🛗', category: 'basic' },
  
  // Comodidad
  { id: 'room_service', name: 'Servicio a la Habitación', icon: '🍽️', category: 'comfort' },
  { id: 'laundry', name: 'Lavandería', icon: '👕', category: 'comfort' },
  { id: 'concierge', name: 'Conserjería', icon: '🎩', category: 'comfort' },
  { id: 'luggage_storage', name: 'Guardaequipaje', icon: '🧳', category: 'comfort' },
  { id: 'daily_housekeeping', name: 'Limpieza Diaria', icon: '🧹', category: 'comfort' },
  
  // Lujo
  { id: 'spa', name: 'Spa', icon: '🧘', category: 'luxury' },
  { id: 'gym', name: 'Gimnasio', icon: '💪', category: 'luxury' },
  { id: 'pool', name: 'Piscina', icon: '🏊', category: 'luxury' },
  { id: 'restaurant', name: 'Restaurante', icon: '🍴', category: 'luxury' },
  { id: 'bar', name: 'Bar', icon: '🍸', category: 'luxury' },
  
  // Negocios
  { id: 'business_center', name: 'Centro de Negocios', icon: '💼', category: 'business' },
  { id: 'meeting_rooms', name: 'Salas de Reuniones', icon: '🏢', category: 'business' },
  { id: 'conference_facilities', name: 'Instalaciones de Conferencias', icon: '📊', category: 'business' },
  
  // Recreación
  { id: 'garden', name: 'Jardín', icon: '🌳', category: 'recreation' },
  { id: 'terrace', name: 'Terraza', icon: '🌅', category: 'recreation' },
  { id: 'playground', name: 'Parque Infantil', icon: '🎠', category: 'recreation' },
  { id: 'game_room', name: 'Sala de Juegos', icon: '🎮', category: 'recreation' },
];

export const HOTEL_CATEGORIES = [
  { value: 'budget', label: 'Económico', icon: '💰' },
  { value: 'standard', label: 'Estándar', icon: '⭐' },
  { value: 'luxury', label: 'Lujo', icon: '💎' },
  { value: 'boutique', label: 'Boutique', icon: '🏛️' },
  { value: 'resort', label: 'Resort', icon: '🏖️' },
];

export const PRICE_RANGES = [
  { value: 'budget', label: 'Económico', icon: '💰' },
  { value: 'medium', label: 'Medio', icon: '💵' },
  { value: 'high', label: 'Alto', icon: '💸' },
  { value: 'luxury', label: 'Lujo', icon: '💎' },
];

export function createEmptyHotelDetails(address: string): HotelDetails {
  return {
    address,
    name: '',
    description: '',
    shortDescription: '',
    location: {
      address: '',
      city: '',
      state: '',
      country: 'El Salvador',
      postalCode: ''
    },
    contact: {
      phone: '',
      email: '',
      website: ''
    },
    category: 'standard',
    starRating: 3,
    priceRange: 'medium',
    amenities: [],
    policies: {
      checkIn: '15:00',
      checkOut: '11:00',
      cancellationPolicy: '',
      petPolicy: '',
      smokingPolicy: ''
    },
    verified: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };
}
