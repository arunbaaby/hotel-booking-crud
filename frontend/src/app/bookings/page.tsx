'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getBookings, deleteBooking, Booking } from '@/lib/adminApi';
import { useToast } from '@/context/ToastContext';
import UserNav from '@/components/UserNav';
import ProtectedRoute from '@/components/ProtectedRoute';
import Modal from '@/components/Modal';
import Link from 'next/link';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null);

  const fetchBookings = async () => {
    try {
      const data = await getBookings();
      setBookings(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = (id: number) => {
    setBookingToCancel(id);
    setCancelModalOpen(true);
  };

  const confirmCancel = async () => {
    if (!bookingToCancel) return;
    try {
      await deleteBooking(bookingToCancel);
      showToast('Booking cancelled successfully', 'success');
      fetchBookings();
    } catch (err: any) {
      showToast(err.message || 'Failed to cancel booking', 'error');
    } finally {
      setCancelModalOpen(false);
      setBookingToCancel(null);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const isCancellable = (startDate?: string) => {
    if (!startDate) return false;
    const checkIn = new Date(startDate);
    checkIn.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffTime = checkIn.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 1;
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <UserNav />
        <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
          <h1 className="text-3xl font-extrabold text-brand-navy mb-8">My Bookings</h1>

          {loading && (
            <div className="flex items-center gap-3 text-gray-500">
              <div className="w-6 h-6 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin shrink-0" />
              Loading your bookings...
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4 mb-6">
              {error}
            </div>
          )}

          {!loading && bookings.length === 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="text-6xl mb-4">🏖️</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">No Bookings Yet</h2>
              <p className="text-gray-500 mb-6">You haven't made any bookings yet. Ready for your next adventure?</p>
              <Link href="/"
                className="inline-block bg-brand-navy hover:bg-brand-navy-dark text-white font-bold py-3 px-8 rounded-lg transition-colors"
              >
                Explore Hotels
              </Link>
            </div>
          )}

          {!loading && bookings.length > 0 && (
            <div className="flex flex-col gap-6">
              {bookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {booking.room?.hotel?.name || 'Unknown Hotel'}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {booking.room?.type ? <span className="capitalize">{booking.room.type} Room</span> : 'Room'}
                          {' • '}
                          Room No: {booking.room?.room_number || 'N/A'}
                        </p>
                      </div>
                      <span className={`px-3 py-1 text-xs font-bold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 uppercase'}`}>
                        {booking.status || 'Confirmed'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <div className="text-xs font-bold text-gray-500 uppercase mb-1">Check-in</div>
                        <div className="font-medium text-gray-900">
                          {booking.start_date ? new Date(booking.start_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <div className="text-xs font-bold text-gray-500 uppercase mb-1">Check-out</div>
                        <div className="font-medium text-gray-900">
                          {booking.end_date ? new Date(booking.end_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 border-t md:border-t-0 md:border-l border-gray-200 p-6 flex flex-col justify-between items-end md:w-64 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-bold text-gray-500 uppercase mb-1">Total Price</div>
                      <div className="text-2xl font-extrabold text-brand-navy">
                        ₹{(booking.total_price || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">Includes taxes & fees</div>
                    </div>
                    
                    <div className="flex flex-col gap-2 w-full mt-6">
                      <Link href={`/hotels/${booking.room?.hotel_id}`}
                        className="w-full text-center border border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white font-bold py-2 px-4 rounded-lg transition-colors"
                      >
                        View Hotel
                      </Link>
                      {isCancellable(booking.start_date) ? (
                        <button
                          onClick={() => booking.id && handleCancelClick(booking.id)}
                          className="w-full text-center border border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-bold py-2 px-4 rounded-lg transition-colors"
                        >
                          Cancel Booking
                        </button>
                      ) : (
                        <button
                          disabled
                          title="Cannot cancel within 24 hours of check-in"
                          className="w-full text-center bg-gray-100 text-gray-400 font-bold py-2 px-4 rounded-lg cursor-not-allowed"
                        >
                          Cancel Unavailable
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Booking"
      >
        <div className="py-4">
          <p className="text-gray-700 mb-6">
            Are you sure you want to cancel this booking? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setCancelModalOpen(false)}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
            >
              No, keep it
            </button>
            <button
              onClick={confirmCancel}
              className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors"
            >
              Yes, cancel booking
            </button>
          </div>
        </div>
      </Modal>
    </ProtectedRoute>
  );
}
