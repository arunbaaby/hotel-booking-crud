'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/Modal';
import Link from 'next/link';
import {
  Hotel,
  getHotels,
  createHotel,
  updateHotel,
  deleteHotel,
  createRoom,
} from '@/lib/adminApi';
import { useToast } from '@/context/ToastContext';

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:8000';

const inputCls =
  'mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-navy focus:border-transparent';

const ROOM_TYPES = ['single', 'double', 'suite', 'deluxe'];

export default function AdminHotels() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // ── Hotel modal state ────────────────────────────
  const [hotelModalOpen, setHotelModalOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [hotelForm, setHotelForm] = useState({
    name: '',
    address: '',
    city: '',
    price_per_night: 0 as number,
    image: null as File | null,
  });
  const [submittingHotel, setSubmittingHotel] = useState(false);

  // ── Room modal state ─────────────────────────────
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [roomForm, setRoomForm] = useState({
    hotel_id: 0,
    hotel_name: '',
    room_number: '',
    type: 'single',
    price: 0,
    available: true,
  });
  const [submittingRoom, setSubmittingRoom] = useState(false);

  const fetchHotels = async () => {
    try {
      const data = await getHotels();
      setHotels(data);
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHotels(); }, []);

  // Hotel CRUD
  const openCreateHotel = () => {
    setEditingHotel(null);
    setHotelForm({ name: '', address: '', city: '', price_per_night: 0, image: null });
    setHotelModalOpen(true);
  };

  const openEditHotel = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setHotelForm({ name: hotel.name, address: hotel.address, city: hotel.city, price_per_night: hotel.price_per_night, image: null });
    setHotelModalOpen(true);
  };

  const handleHotelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingHotel(true);
    const formData = new FormData();
    formData.append('name', hotelForm.name);
    formData.append('address', hotelForm.address);
    formData.append('city', hotelForm.city);
    formData.append('price_per_night', String(hotelForm.price_per_night));
    if (hotelForm.image) formData.append('image', hotelForm.image);
    try {
      if (editingHotel) {
        await updateHotel(editingHotel.id, formData);
      } else {
        await createHotel(formData);
      }
      setHotelModalOpen(false);
      fetchHotels();
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmittingHotel(false);
    }
  };

  const handleDeleteHotel = async (id: number) => {
    if (!confirm('Delete this hotel and all its rooms?')) return;
    try {
      await deleteHotel(id);
      fetchHotels();
      showToast('Hotel deleted.', 'success');
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    }
  };

  // Room CRUD (triggered from hotel row)
  const openAddRoom = (hotel: Hotel) => {
    setRoomForm({ hotel_id: hotel.id, hotel_name: hotel.name, room_number: '', type: 'single', price: 0, available: true });
    setRoomModalOpen(true);
  };

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRoom(true);
    try {
      await createRoom({
        hotel_id: roomForm.hotel_id,
        room_number: roomForm.room_number,
        type: roomForm.type,
        price: roomForm.price,
        available: roomForm.available,
      });
      setRoomModalOpen(false);
      fetchHotels();
      showToast('Room added successfully.', 'success');
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmittingRoom(false);
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hotels</h1>
          <p className="text-sm text-gray-500 mt-1">{hotels.length} properties listed</p>
        </div>
        <button
          onClick={openCreateHotel}
          className="flex items-center gap-2 bg-brand-navy hover:bg-brand-navy-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
        >
          <span className="text-base">+</span> Add Hotel
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 py-12 text-gray-400 text-sm">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin" />
          Loading hotels…
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left">
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Hotel</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Location</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Price / Night</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Image</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {hotels.map((h) => (
                <tr key={h.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-medium text-gray-900">{h.name}</td>
                  <td className="px-5 py-4 text-gray-500">{h.address}, {h.city}</td>
                  <td className="px-5 py-4 font-semibold text-brand-navy">₹{h.price_per_night.toLocaleString()}</td>
                  <td className="px-5 py-4">
                    {h.image_path ? (
                      <img
                        src={`${baseUrl}/storage/${h.image_path}`}
                        alt={h.name}
                        className="w-14 h-10 object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-gray-300 text-xs">No image</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/rooms?hotel_id=${h.id}&hotel_name=${encodeURIComponent(h.name)}`}
                        className="text-xs font-medium text-blue-600 border border-blue-300 hover:bg-blue-600 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                      >
                        View Rooms
                      </Link>
                      <button
                        onClick={() => openAddRoom(h)}
                        className="text-xs font-medium text-green-600 border border-green-300 hover:bg-green-600 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                      >
                        + Add Room
                      </button>
                      <button
                        onClick={() => openEditHotel(h)}
                        className="text-xs font-medium text-brand-navy border border-brand-navy/30 hover:bg-brand-navy hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteHotel(h.id)}
                        className="text-xs font-medium text-red-500 border border-red-200 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {hotels.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-400 text-sm">
                    No hotels yet. Click <strong>Add Hotel</strong> to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Hotel Modal ─────────────────────────────────────── */}
      <Modal isOpen={hotelModalOpen} onClose={() => setHotelModalOpen(false)} title={editingHotel ? 'Edit Hotel' : 'Add Hotel'}>
        <form onSubmit={handleHotelSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Name</label>
            <input type="text" required value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Address</label>
            <input type="text" required value={hotelForm.address} onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">City</label>
            <input type="text" required value={hotelForm.city} onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Price per Night (₹)</label>
            <input type="number" required min={0} value={hotelForm.price_per_night} onChange={(e) => setHotelForm({ ...hotelForm, price_per_night: Number(e.target.value) })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Hotel Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setHotelForm({ ...hotelForm, image: e.target.files?.[0] ?? null })} className="mt-1 block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-brand-navy hover:file:bg-blue-100" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setHotelModalOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submittingHotel} className="px-4 py-2 text-sm rounded-lg bg-brand-navy hover:bg-brand-navy-dark text-white font-semibold disabled:opacity-60 transition-colors">
              {submittingHotel ? 'Saving…' : editingHotel ? 'Update Hotel' : 'Create Hotel'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Add Room Modal (pre-filled hotel) ───────────────── */}
      <Modal isOpen={roomModalOpen} onClose={() => setRoomModalOpen(false)} title={`Add Room — ${roomForm.hotel_name}`}>
        <form onSubmit={handleRoomSubmit} className="space-y-4">
          {/* Hotel is pre-selected — show as read-only badge */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm">
            <span className="text-blue-500 font-semibold">Hotel: </span>
            <span className="text-blue-900 font-bold">{roomForm.hotel_name}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Room Number</label>
              <input type="text" required value={roomForm.room_number} onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })} className={inputCls} placeholder="e.g. 101" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Price (₹)</label>
              <input type="number" required min={0} value={roomForm.price || ''} onChange={(e) => setRoomForm({ ...roomForm, price: Number(e.target.value) })} className={inputCls} placeholder="e.g. 2500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Room Type</label>
            <select value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })} className={inputCls}>
              {ROOM_TYPES.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <div
              onClick={() => setRoomForm({ ...roomForm, available: !roomForm.available })}
              className={`w-10 h-5 rounded-full transition-colors relative ${roomForm.available ? 'bg-brand-navy' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${roomForm.available ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-gray-700">Available for booking</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setRoomModalOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submittingRoom} className="px-4 py-2 text-sm rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold disabled:opacity-60 transition-colors">
              {submittingRoom ? 'Adding…' : 'Add Room'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
