import { z } from 'zod';

export const hotelFormSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  description: z.string().min(1, 'La descripción es requerida'),
  city: z.string().min(1, 'La ciudad es requerida'),
  country: z.string().min(1, 'El país es requerido'),
  address: z.string().min(1, 'La dirección es requerida'),
  starRating: z.number().min(1).max(5),
  amenities: z.array(z.string()),
  images: z.array(z.string()),
});

export const roomFormSchema = z.object({
  hotelId: z.string().min(1, 'El hotel es requerido'),
  type: z.number().min(0).max(2),
  price: z.string().min(1, 'El precio es requerido'),
  amenities: z.array(z.string()),
  maxOccupancy: z.number().min(1),
});

export const tokenFormSchema = z.object({
  hotelId: z.string().min(1, 'El hotel es requerido'),
  roomId: z.string().min(1, 'La habitación es requerida'),
  price: z.string().min(1, 'El precio es requerido'),
  startDate: z.string().min(1, 'La fecha de inicio es requerida'),
  endDate: z.string().min(1, 'La fecha de fin es requerida'),
});

