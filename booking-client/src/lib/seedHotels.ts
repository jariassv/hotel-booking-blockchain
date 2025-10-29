import { HotelDetails } from '@/types/hotel';
import { addHotel } from './database';

// Hoteles de ejemplo para poblar la base de datos
const sampleHotels: Omit<HotelDetails, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: "Hotel Marriott Bogotá",
    description: "Hotel de lujo en el corazón de Bogotá con todas las comodidades modernas y servicio de clase mundial.",
    address: "0x1234567890123456789012345678901234567890",
    location: {
      city: "Bogotá",
      country: "Colombia",
      address: "Carrera 7 #32-16, Bogotá, Colombia"
    },
    category: "Lujo",
    starRating: 5,
    priceRange: "Alto",
    amenities: ["WiFi", "Estacionamiento", "Restaurante", "Gimnasio", "Piscina", "Spa"],
    contact: {
      email: "reservas@marriottbogota.com",
      phone: "+57 1 234-5678"
    },
    images: [],
    isVerified: true,
    rooms: []
  },
  {
    name: "Hotel Hilton Medellín",
    description: "Hotel moderno en Medellín con vistas espectaculares de la ciudad y excelente ubicación.",
    address: "0x2345678901234567890123456789012345678901",
    location: {
      city: "Medellín",
      country: "Colombia",
      address: "Calle 50 #50-20, Medellín, Colombia"
    },
    category: "Negocios",
    starRating: 4,
    priceRange: "Medio",
    amenities: ["WiFi", "Estacionamiento", "Restaurante", "Gimnasio", "Spa"],
    contact: {
      email: "info@hiltonmedellin.com",
      phone: "+57 4 567-8901"
    },
    images: [],
    isVerified: true,
    rooms: []
  },
  {
    name: "Hotel Cartagena Plaza",
    description: "Hotel boutique en el centro histórico de Cartagena con encanto colonial y modernas comodidades.",
    address: "0x3456789012345678901234567890123456789012",
    location: {
      city: "Cartagena",
      country: "Colombia",
      address: "Calle de la Moneda #3-33, Cartagena, Colombia"
    },
    category: "Boutique",
    starRating: 4,
    priceRange: "Medio",
    amenities: ["WiFi", "Restaurante", "Spa", "Terraza"],
    contact: {
      email: "reservas@cartagenaplaza.com",
      phone: "+57 5 678-9012"
    },
    images: [],
    isVerified: true,
    rooms: []
  },
  {
    name: "Hotel Cali Centro",
    description: "Hotel económico en el centro de Cali, perfecto para viajeros de negocios y turistas.",
    address: "0x4567890123456789012345678901234567890123",
    location: {
      city: "Cali",
      country: "Colombia",
      address: "Carrera 4 #8-73, Cali, Colombia"
    },
    category: "Económico",
    starRating: 3,
    priceRange: "Bajo",
    amenities: ["WiFi", "Estacionamiento", "Restaurante"],
    contact: {
      email: "info@calicentro.com",
      phone: "+57 2 789-0123"
    },
    images: [],
    isVerified: true,
    rooms: []
  },
  {
    name: "Hotel Santa Marta Beach",
    description: "Hotel frente al mar en Santa Marta con acceso directo a la playa y actividades acuáticas.",
    address: "0x5678901234567890123456789012345678901234",
    location: {
      city: "Santa Marta",
      country: "Colombia",
      address: "Carrera 1 #22-10, Santa Marta, Colombia"
    },
    category: "Playa",
    starRating: 4,
    priceRange: "Medio",
    amenities: ["WiFi", "Estacionamiento", "Restaurante", "Piscina", "Spa", "Actividades Acuáticas"],
    contact: {
      email: "reservas@santamartabeach.com",
      phone: "+57 5 890-1234"
    },
    images: [],
    isVerified: true,
    rooms: []
  }
];

export function seedHotels(): boolean {
  try {
    console.log('🌱 Sembrando hoteles de ejemplo...');
    
    let successCount = 0;
    sampleHotels.forEach((hotel, index) => {
      const hotelWithId: HotelDetails = {
        ...hotel,
        id: `hotel-${index + 1}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      if (addHotel(hotelWithId)) {
        successCount++;
        console.log(`✅ Hotel agregado: ${hotel.name}`);
      } else {
        console.log(`❌ Error agregando hotel: ${hotel.name}`);
      }
    });
    
    console.log(`🎉 Se sembraron ${successCount} de ${sampleHotels.length} hoteles`);
    return successCount === sampleHotels.length;
  } catch (error) {
    console.error('❌ Error sembrando hoteles:', error);
    return false;
  }
}

export function clearHotels(): boolean {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hotel_booking_hotels');
      console.log('🗑️ Base de datos de hoteles limpiada');
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Error limpiando hoteles:', error);
    return false;
  }
}
