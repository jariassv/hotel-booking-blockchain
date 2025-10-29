import { HotelDetails } from '@/types/hotel';

// Simulación de base de datos local usando localStorage
const HOTELS_KEY = 'hotel_booking_hotels';

export function getHotels(): HotelDetails[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = localStorage.getItem(HOTELS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading hotels from localStorage:', error);
    return [];
  }
}

export function addHotel(hotel: HotelDetails): boolean {
  try {
    const hotels = getHotels();

    // Verificar si el hotel ya existe
    const existingIndex = hotels.findIndex(h => h.address.toLowerCase() === hotel.address.toLowerCase());

    if (existingIndex >= 0) {
      // Actualizar hotel existente
      hotels[existingIndex] = { ...hotel, updatedAt: new Date() };
    } else {
      // Agregar nuevo hotel
      hotels.push({ ...hotel, createdAt: new Date(), updatedAt: new Date() });
    }

    localStorage.setItem(HOTELS_KEY, JSON.stringify(hotels));
    return true;
  } catch (error) {
    console.error('Error saving hotel to localStorage:', error);
    return false;
  }
}

export function getHotelByAddress(address: string): HotelDetails | null {
  const hotels = getHotels();
  return hotels.find(h => h.address.toLowerCase() === address.toLowerCase()) || null;
}

export function getHotelById(id: string): HotelDetails | null {
  const hotels = getHotels();
  return hotels.find(h => h.id === id) || null;
}

export function updateHotel(address: string, updates: Partial<HotelDetails>): boolean {
  try {
    const hotels = getHotels();
    const index = hotels.findIndex(h => h.address.toLowerCase() === address.toLowerCase());

    if (index >= 0) {
      hotels[index] = { ...hotels[index], ...updates, updatedAt: new Date() };
      localStorage.setItem(HOTELS_KEY, JSON.stringify(hotels));
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error updating hotel in localStorage:', error);
    return false;
  }
}

export function deleteHotel(address: string): boolean {
  try {
    const hotels = getHotels();
    const filteredHotels = hotels.filter(h => h.address.toLowerCase() !== address.toLowerCase());

    if (filteredHotels.length !== hotels.length) {
      localStorage.setItem(HOTELS_KEY, JSON.stringify(filteredHotels));
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error deleting hotel from localStorage:', error);
    return false;
  }
}

export function clearAllHotels(): boolean {
  try {
    localStorage.removeItem(HOTELS_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing hotels from localStorage:', error);
    return false;
  }
}

export function migrateHotelsWithoutId(): boolean {
  try {
    const hotels = getHotels();
    let hasChanges = false;
    
    const migratedHotels = hotels.map(hotel => {
      let hotelChanged = false;
      let updatedHotel = { ...hotel };
      
      // Agregar ID si no existe
      if (!hotel.id) {
        updatedHotel.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        hotelChanged = true;
      }
      
      // Convertir amenities de objetos a strings si es necesario
      if (hotel.amenities && Array.isArray(hotel.amenities)) {
        const convertedAmenities = hotel.amenities.map(amenity => {
          if (typeof amenity === 'object' && amenity !== null) {
            // Si es un objeto, convertir a string usando el name o id
            return amenity.name || amenity.id || amenity;
          }
          return amenity;
        });
        
        if (JSON.stringify(convertedAmenities) !== JSON.stringify(hotel.amenities)) {
          updatedHotel.amenities = convertedAmenities;
          hotelChanged = true;
        }
      }
      
      if (hotelChanged) {
        hasChanges = true;
      }
      
      return updatedHotel;
    });
    
    if (hasChanges) {
      localStorage.setItem(HOTELS_KEY, JSON.stringify(migratedHotels));
      console.log('✅ Hoteles migrados: IDs agregados y amenities convertidos a strings');
    }
    
    return hasChanges;
  } catch (error) {
    console.error('Error migrating hotels:', error);
    return false;
  }
}

export function forceMigrateAllHotels(): boolean {
  try {
    const hotels = getHotels();
    let hasChanges = false;
    
    const migratedHotels = hotels.map(hotel => {
      let hotelChanged = false;
      let updatedHotel = { ...hotel };
      
      // Agregar ID si no existe
      if (!hotel.id) {
        updatedHotel.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        hotelChanged = true;
      }
      
      // Convertir amenities de objetos a strings si es necesario
      if (hotel.amenities && Array.isArray(hotel.amenities)) {
        const convertedAmenities = hotel.amenities.map(amenity => {
          if (typeof amenity === 'object' && amenity !== null) {
            // Si es un objeto, convertir a string usando el name o id
            return amenity.name || amenity.id || amenity;
          }
          return amenity;
        });
        
        if (JSON.stringify(convertedAmenities) !== JSON.stringify(hotel.amenities)) {
          updatedHotel.amenities = convertedAmenities;
          hotelChanged = true;
        }
      }
      
      if (hotelChanged) {
        hasChanges = true;
      }
      
      return updatedHotel;
    });
    
    if (hasChanges) {
      localStorage.setItem(HOTELS_KEY, JSON.stringify(migratedHotels));
      console.log('✅ Migración forzada completada: IDs agregados y amenities convertidos a strings');
    }
    
    return hasChanges;
  } catch (error) {
    console.error('Error force migrating hotels:', error);
    return false;
  }
}
