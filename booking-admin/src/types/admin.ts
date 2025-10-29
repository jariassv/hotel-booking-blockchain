export interface AdminStats {
  totalHotels: number;
  totalRooms: number;
  totalTokens: number;
  activeReservations: number;
  totalRevenue: string;
  monthlyRevenue: string;
}

export interface Hotel {
  id: string;
  name: string;
  description: string;
  location: {
    city: string;
    country: string;
    address: string;
  };
  starRating: number;
  amenities: string[];
  images: string[];
  rooms: Room[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  hotelId: string;
  type: number; // 0: Standard, 1: Deluxe, 2: Suite
  price: string;
  amenities: string[];
  maxOccupancy: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Token {
  tokenId: string;
  hotelId: string;
  roomId: string;
  roomType: number;
  price: string;
  startDate: string;
  endDate: string;
  status: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  address: string;
  role: 'admin' | 'hotel' | 'user';
  isActive: boolean;
  createdAt: string;
  lastActivity: string;
}

