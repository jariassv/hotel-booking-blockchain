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
