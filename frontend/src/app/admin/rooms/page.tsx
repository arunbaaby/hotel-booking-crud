'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/Modal';
import Link from 'next/link';
import { Room, getRooms, createRoom, updateRoom, deleteRoom } from '@/lib/adminApi';
import { useToast } from '@/context/ToastContext';

const inputCls =
  'mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-navy focus:border-transparent';

const ROOM_TYPES = ['single', 'double', 'suite', 'deluxe'];

const typeBadge: Record<string, string> = {
  single: 'bg-blue-50 text-blue-600',
  double: 'bg-blue-50 text-blue-600',
  suite: 'bg-yellow-50 text-yellow-700',
  deluxe: 'bg-pink-50 text-pink-600',
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [filterHotelId, setFilterHotelId] = useState<number | null>(null);
  const [filterHotelName, setFilterHotelName] = useState<string>('');
  const [form, setForm] = useState({
    hotel_id: 0,
    room_number: '',
    type: 'single',
    price: 0,
    available: true,
  });
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const fetchRooms = async () => {
    try {
      const data = await getRooms();
      setRooms(data);
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const hid = params.get('hotel_id');
      const hname = params.get('hotel_name');
      if (hid) setFilterHotelId(Number(hid));
      if (hname) setFilterHotelName(hname);
    }
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ hotel_id: filterHotelId || 0, room_number: '', type: 'single', price: 0, available: true });
    setModalOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditing(room);
    setForm({
      hotel_id: room.hotel_id,
      room_number: String(room.room_number),
      type: room.type,
      price: Number(room.price),
      available: room.available,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await updateRoom(editing.id, form);
      } else {
        await createRoom(form);
      }
      setModalOpen(false);
      fetchRooms();
      showToast(editing ? 'Room updated.' : 'Room created.', 'success');
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this room?')) return;
    try {
      await deleteRoom(id);
      fetchRooms();
      showToast('Room deleted.', 'success');
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : String(e));
    }
  };

  const displayedRooms = filterHotelId ? rooms.filter(r => r.hotel_id === filterHotelId) : rooms;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Rooms</h1>
            {filterHotelId && (
              <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                Showing for: {filterHotelName || `Hotel #${filterHotelId}`}
                <button onClick={() => window.location.href = '/admin/rooms'} className="text-blue-400 hover:text-blue-600 ml-1">
                  ✕
                </button>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{displayedRooms.length} rooms configured</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-brand-navy hover:bg-brand-navy-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
        >
          <span className="text-base">+</span> Add Room
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 py-12 text-gray-400 text-sm">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin" />
          Loading rooms…
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left">
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Room #</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Hotel</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Type</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Price / Night</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {displayedRooms.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-semibold text-gray-900">#{r.room_number}</td>
                  <td className="px-5 py-4 text-gray-500 font-medium text-brand-navy">{r.hotel?.name || `ID: ${r.hotel_id}`}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${typeBadge[r.type] ?? 'bg-gray-100 text-gray-600'}`}>
                      {r.type}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-brand-navy">₹{Number(r.price).toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.available ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                      {r.available ? 'Available' : 'Occupied'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(r)}
                        className="text-xs font-medium text-brand-navy border border-brand-navy/30 hover:bg-brand-navy hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-xs font-medium text-red-500 border border-red-200 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {displayedRooms.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-gray-400 text-sm">
                    No rooms yet. Click <strong>Add Room</strong> to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Room' : 'Add Room'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Hotel ID</label>
              <input type="number" required min={1} value={form.hotel_id} onChange={(e) => setForm({ ...form, hotel_id: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Room Number</label>
              <input type="text" required value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputCls}>
                {ROOM_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Price (₹)</label>
              <input type="number" required min={0} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className={inputCls} />
            </div>
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <div
              onClick={() => setForm({ ...form, available: !form.available })}
              className={`w-10 h-5 rounded-full transition-colors relative ${form.available ? 'bg-brand-navy' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.available ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-gray-700">Available</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="px-4 py-2 text-sm rounded-lg bg-brand-navy hover:bg-brand-navy-dark text-white font-semibold disabled:opacity-60 transition-colors">
              {submitting ? 'Saving…' : editing ? 'Update Room' : 'Create Room'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
