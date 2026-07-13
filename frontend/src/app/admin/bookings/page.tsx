'use client';

import { useEffect, useState } from 'react';
import { getBookings, deleteBooking, Booking } from '@/lib/adminApi';
import { useToast } from '@/context/ToastContext';

export default function AdminBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await getBookings();
      setBookings(data);
    } catch (e: any) {
      showToast(e.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!confirm('Are you sure you want to delete this booking?')) return;
    
    try {
      await deleteBooking(id);
      setBookings(bookings.filter((b) => b.id !== id));
      showToast('Booking deleted.', 'success');
    } catch (e: any) {
      showToast(e.message || 'Failed to delete booking');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Bookings Management</h1>
          <p className="text-sm text-gray-500 mt-1">View and manage all customer bookings</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 text-gray-500">
          <div className="w-5 h-5 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin" />
          Loading bookings...
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Hotel / Room</th>
                <th className="px-6 py-4">Dates</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.length > 0 ? (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">#{booking.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{booking.user?.name || 'Unknown'}</div>
                      <div className="text-xs text-gray-500">{booking.user?.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-brand-navy">{booking.room?.hotel?.name || 'Unknown Hotel'}</div>
                      <div className="text-xs text-gray-500">{booking.room?.type} - {booking.room?.room_number}</div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div>In: <span className="font-medium">{booking.start_date}</span></div>
                      <div>Out: <span className="font-medium">{booking.end_date}</span></div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        booking.status === 'confirmed' ? 'bg-green-50 text-green-700' :
                        booking.status === 'cancelled' ? 'bg-red-50 text-red-700' :
                        'bg-yellow-50 text-yellow-700'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">
                      ₹{booking.total_price?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(booking.id)}
                        className="text-red-600 hover:text-red-900 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
