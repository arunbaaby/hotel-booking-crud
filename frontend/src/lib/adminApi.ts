// src/lib/adminApi.ts

import { api } from '@/lib/api';

export interface Hotel {
  id: number;
  name: string;
  address: string;
  city: string;
  price_per_night: number;
  image_path?: string; // optional image path returned from backend
  rooms?: Room[]; // eager loaded rooms
}

export interface Room {
  id: number;
  hotel_id: number;
  room_number: string | number;
  type: string;
  price: number;
  available: boolean;
  hotel?: Hotel;
}

// Hotels
export const getHotels = () => api<Hotel[]>('hotels');
export const getHotel = (id: number | string) => api<Hotel>(`hotels/${id}`);
export const createHotel = (data: FormData) =>
  api<Hotel>('hotels', { method: 'POST', body: data });
export const updateHotel = (id: number, data: FormData) =>
  api<Hotel>(`hotels/${id}`, { method: 'PUT', body: data });
export const deleteHotel = (id: number) =>
  api<{ message: string }>(`hotels/${id}`, { method: 'DELETE' });

// Rooms (admin)
export const getRooms = (hotelId?: number) =>
  hotelId ? api<Room[]>(`rooms?hotel_id=${hotelId}`) : api<Room[]>('rooms');
export const createRoom = (data: Omit<Room, 'id'>) =>
  api<Room>('rooms', { method: 'POST', body: JSON.stringify(data) });
export const updateRoom = (id: number, data: Partial<Room>) =>
  api<Room>(`rooms/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteRoom = (id: number) =>
  api<{ message: string }>(`rooms/${id}`, { method: 'DELETE' });

// Bookings
export interface Booking {
  id?: number;
  user_id?: number;
  room_id: number;
  start_date?: string;
  end_date?: string;
  check_in_date?: string; // used for creation
  check_out_date?: string; // used for creation
  total_price?: number;
  status?: string;
  user?: { id: number; name: string; email: string };
  room?: Room & { hotel?: Hotel };
}

export const createBooking = (data: Booking) =>
  api<Booking>('bookings', { method: 'POST', body: JSON.stringify(data) });
export const getBookings = () => api<Booking[]>('bookings');
export const deleteBooking = (id: number) =>
  api<{ message: string }>(`bookings/${id}`, { method: 'DELETE' });
