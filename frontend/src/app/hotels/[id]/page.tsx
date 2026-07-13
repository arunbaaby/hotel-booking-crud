'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getHotel, Hotel } from '@/lib/adminApi';
import { useAuth } from '@/context/AuthContext';
import UserNav from '@/components/UserNav';

export default function HotelDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, logout, showLogin } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        if (!id) return;
        const data = await getHotel(id as string);
        setHotel(data);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:8000';

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* ── Navbar ───────────────────────────── */}
      <UserNav />

      {/* ── Body ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-6 py-6 flex flex-col gap-6 flex-1">
        {loading && (
          <div className="flex items-center gap-3 text-gray-500">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin shrink-0" />
            Loading hotel details…
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
            {error}
          </div>
        )}

        {hotel && (
          <>
            {/* Hotel Summary */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col md:flex-row">
              <div className="md:w-1/3 h-64 md:h-auto shrink-0 relative">
                {hotel.image_path ? (
                  <img
                    src={`${baseUrl}/storage/${hotel.image_path}`}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl bg-blue-50">
                    🏨
                  </div>
                )}
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-extrabold text-brand-navy">{hotel.name}</h1>
                    <p className="text-sm text-gray-500 mt-1">📍 {hotel.address}, {hotel.city}</p>
                  </div>
                  <span className="bg-green-700 text-white text-sm font-bold rounded px-3 py-1">
                    4.2 ★
                  </span>
                </div>
                
                <div className="mt-4 flex flex-wrap gap-2">
                   <span className="text-xs font-medium text-green-700 bg-green-50 rounded px-2 py-1">Free Cancellation</span>
                   <span className="text-xs font-medium text-blue-700 bg-blue-50 rounded px-2 py-1">Sanitized Rooms</span>
                   <span className="text-xs font-medium text-purple-700 bg-purple-50 rounded px-2 py-1">Couple Friendly</span>
                </div>
                <div className="mt-auto pt-6">
                   <h2 className="text-lg font-bold text-gray-800">About this property</h2>
                   <p className="text-sm text-gray-600 mt-2">
                     Experience a comfortable stay at {hotel.name} located in {hotel.city}. 
                     Enjoy top-notch amenities, beautiful surroundings, and excellent service.
                   </p>
                </div>
              </div>
            </div>

            {/* Packages/Rooms */}
            <h2 className="text-2xl font-bold text-gray-800 mt-4 border-b pb-2">Available Packages & Rooms</h2>
            
            {hotel.rooms && hotel.rooms.length > 0 ? (
              <div className="flex flex-col gap-4 mt-2">
                {hotel.rooms.map((room) => (
                  <div key={room.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-brand-navy capitalize">{room.type} Room</h3>
                      <p className="text-sm text-gray-500 mt-1">Room No: {room.room_number}</p>
                      
                      <div className="mt-4 space-y-2">
                         <div className="flex items-center gap-2 text-sm text-green-700">
                           <span>✓</span> Free Cancellation till 24 hrs before check-in
                         </div>
                         <div className="flex items-center gap-2 text-sm text-gray-600">
                           <span>🍳</span> Breakfast Included
                         </div>
                         <div className="flex items-center gap-2 text-sm text-gray-600">
                           <span>📶</span> Free WiFi
                         </div>
                      </div>
                    </div>
                    
                    <div className="md:w-64 shrink-0 flex flex-col justify-between items-end border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                      <div className="text-right">
                         <div className="text-2xl font-extrabold text-gray-900">
                           ₹{room.price.toLocaleString()}
                         </div>
                         <div className="text-xs text-gray-400 mt-1">+ ₹{Math.round(room.price * 0.18)} taxes & fees</div>
                         <div className="text-xs text-gray-400">per night</div>
                      </div>
                      
                      {room.available ? (
                         <Link
                           href={`/checkout?hotelId=${hotel.id}&roomId=${room.id}`}
                           className="mt-4 w-full block text-center bg-brand-navy hover:bg-brand-navy-dark text-white font-bold py-3 rounded-lg transition-colors"
                         >
                           Book this package
                         </Link>
                      ) : (
                         <button disabled className="mt-4 w-full bg-gray-300 text-white font-bold py-3 rounded-lg cursor-not-allowed">
                           Sold Out
                         </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-500">
                No rooms or packages available for this property at the moment.
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Footer ─────────────────────────── */}
      <footer className="bg-white border-t border-gray-200 text-center py-4 text-xs text-gray-400 mt-auto">
        © 2026 bookMyHotel · All rights reserved
      </footer>
    </div>
  );
}
