'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getHotel, createBooking, Hotel, Room } from '@/lib/adminApi';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import UserNav from '@/components/UserNav';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const hotelId = searchParams?.get('hotelId');
  const roomId = searchParams?.get('roomId');
  
  const { user, logout, showLogin } = useAuth();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Checkout form state
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        if (!hotelId || !roomId) {
          setError('Invalid booking link. Please select a room again.');
          setLoading(false);
          return;
        }
        const data = await getHotel(hotelId);
        setHotel(data);
        const selectedRoom = data.rooms?.find(r => r.id.toString() === roomId);
        if (!selectedRoom) {
          setError('Room not found in this hotel.');
        } else {
          setRoom(selectedRoom);
        }
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [hotelId, roomId]);

  // Set default check-in/out dates for demo
  useEffect(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    setCheckIn(today.toISOString().split('T')[0]);
    setCheckOut(tomorrow.toISOString().split('T')[0]);
  }, []);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to complete your booking.', 'error');
      showLogin();
      return;
    }
    if (!room) return;
    
    setProcessing(true);
    setError('');
    
    try {
      await createBooking({
        room_id: room.id,
        check_in_date: checkIn,
        check_out_date: checkOut,
      });
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || 'Booking failed');
    } finally {
      setProcessing(false);
    }
  };

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:8000';
  const taxAmount = room ? Math.round(room.price * 0.18) : 0;
  const totalPrice = room ? room.price + taxAmount : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500 gap-3">
        <div className="w-6 h-6 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin shrink-0" />
        Loading booking details...
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-3xl font-extrabold text-green-700 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600 mb-6">
            Your stay at <strong>{hotel?.name}</strong> has been successfully booked.
          </p>
          <Link href="/" className="inline-block bg-brand-navy hover:bg-brand-navy-dark text-white font-bold py-3 px-6 rounded-lg transition-colors">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans pb-10">
      {/* ── Navbar ───────────────────────────── */}
      <UserNav />

      {/* ── Main Content ─────────────────────── */}
      <div className="max-w-6xl mx-auto w-full px-6 py-8">
        <h1 className="text-3xl font-extrabold text-brand-navy mb-6">Review your Booking</h1>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Column - Form & Hotel Details */}
          <div className="flex-1 space-y-6">
            {/* Hotel Summary Card */}
            {hotel && (
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row gap-6">
                 <div className="w-32 h-32 shrink-0 rounded-lg overflow-hidden relative">
                   {hotel.image_path ? (
                     <img src={`${baseUrl}/storage/${hotel.image_path}`} alt={hotel.name} className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full bg-blue-50 flex items-center justify-center text-3xl">🏨</div>
                   )}
                 </div>
                 <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-800">{hotel.name}</h2>
                    <div className="text-sm text-gray-500 mt-1">4.2 ★ Couple Friendly</div>
                    <p className="text-xs text-gray-400 mt-2">{hotel.address}, {hotel.city}</p>
                 </div>
              </div>
            )}

            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-4">Guest Details</h2>
              
              {!user ? (
                <div className="bg-blue-50 border border-blue-200 p-5 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-blue-900">Login or create an account</h3>
                    <p className="text-sm text-blue-700 mt-1">Sign in to prefill your details and unlock exclusive deals.</p>
                  </div>
                  <button onClick={showLogin} className="whitespace-nowrap bg-brand-navy hover:bg-brand-navy-dark text-white text-sm font-bold py-2.5 px-6 rounded-lg transition-colors">
                    Login / Create Account
                  </button>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="font-bold text-green-900 block">Logged in as: {user.name}</span>
                    <span className="text-sm text-green-700">{user.email}</span>
                  </div>
                  <button onClick={logout} className="text-sm text-brand-navy border border-brand-navy px-3 py-1 rounded hover:bg-brand-navy hover:text-white transition-colors">
                    Logout
                  </button>
                </div>
              )}

              {user && (
                <form onSubmit={handleBooking} className="mt-6 space-y-4">
                  {/* Guest name & phone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Full Name *</label>
                      <input
                        type="text"
                        defaultValue={user.name}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-brand-navy"
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-brand-navy"
                        placeholder="e.g. +91 98765 43210"
                      />
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Check-in Date *</label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-brand-navy"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Check-out Date *</label>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-brand-navy"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t mt-6">
                    <button
                      type="submit"
                      disabled={processing}
                      className={`w-full text-white font-bold py-3 rounded-lg transition-colors text-lg ${processing ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-navy hover:bg-brand-navy-dark shadow-md'}`}
                    >
                      {processing ? 'Processing...' : 'Confirm Booking'}
                    </button>
                    <p className="text-xs text-center text-gray-500 mt-2">By proceeding, I agree to the User Agreement, Terms of Service and Cancellation Policies.</p>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column - Price Summary */}
          <div className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm sticky top-20">
              <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Price Summary</h3>
              {room && (
                <>
                  <div className="flex justify-between text-sm mb-2 text-gray-600">
                    <span>1 Night | 1 Room</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Room Price</span>
                    <span className="font-medium">₹{room.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-gray-600">Taxes & Fees</span>
                    <span className="font-medium">₹{taxAmount.toLocaleString()}</span>
                  </div>
                  
                  <div className="border-t pt-4 flex justify-between items-center">
                    <span className="font-bold text-gray-800">Total Amount</span>
                    <span className="text-xl font-extrabold text-brand-navy">₹{totalPrice.toLocaleString()}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
