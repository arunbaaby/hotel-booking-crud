'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getHotels, Hotel } from '@/lib/adminApi';
import { useAuth } from '@/context/AuthContext';
import UserNav from '@/components/UserNav';

type SortOption = 'default' | 'price_asc' | 'price_desc';

const PRICE_FILTERS = [
  { label: '₹0 – ₹1,500', min: 0, max: 1500 },
  { label: '₹1,500 – ₹3,000', min: 1500, max: 3000 },
  { label: '₹3,000 – ₹6,000', min: 3000, max: 6000 },
  { label: '₹6,000+', min: 6000, max: Infinity },
];

export default function HotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [filtered, setFiltered] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('default');
  const [activeFilters, setActiveFilters] = useState<Set<number>>(new Set());
  const { user, logout, showLogin } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        const data = await getHotels();
        setHotels(data);
        setFiltered(data);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const applyFilters = (q: string, s: SortOption, priceFilters: Set<number>, base: Hotel[]) => {
    let result = base.filter(
      (h) =>
        h.name.toLowerCase().includes(q.toLowerCase()) ||
        h.city.toLowerCase().includes(q.toLowerCase()) ||
        h.address.toLowerCase().includes(q.toLowerCase())
    );
    if (priceFilters.size > 0) {
      result = result.filter((h) =>
        [...priceFilters].some((idx) => {
          const f = PRICE_FILTERS[idx];
          return h.price_per_night >= f.min && h.price_per_night < f.max;
        })
      );
    }
    if (s === 'price_asc') result = [...result].sort((a, b) => a.price_per_night - b.price_per_night);
    if (s === 'price_desc') result = [...result].sort((a, b) => b.price_per_night - a.price_per_night);
    setFiltered(result);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(search, sort, activeFilters, hotels);
  };

  const handleSort = (s: SortOption) => {
    setSort(s);
    applyFilters(search, s, activeFilters, hotels);
  };

  const handlePriceFilter = (idx: number, checked: boolean) => {
    const next = new Set(activeFilters);
    checked ? next.add(idx) : next.delete(idx);
    setActiveFilters(next);
    applyFilters(search, sort, next, hotels);
  };

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:8000';

  const sortTabs: { val: SortOption; label: string }[] = [
    { val: 'default', label: 'Popularity' },
    { val: 'price_asc', label: 'Price (Low to High)' },
    { val: 'price_desc', label: 'Price (High to Low)' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">

      {/* ── Navbar ───────────────────────────── */}
      <UserNav 
        showSearch 
        initialSearch={search} 
        onSearch={(q) => {
          setSearch(q);
          applyFilters(q, sort, activeFilters, hotels);
        }}
      />

      {/* ── Body ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-6 py-6 flex gap-5 flex-1">

        {/* ── Sidebar ────────────────────────── */}
        <aside className="w-52 shrink-0">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-navy mb-3 pb-2 border-b border-gray-100">
              Price Per Night
            </h3>
            <ul className="space-y-2">
              {PRICE_FILTERS.map((f, idx) => (
                <li key={idx}>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-gray-900">
                    <input
                      type="checkbox"
                      checked={activeFilters.has(idx)}
                      onChange={(e) => handlePriceFilter(idx, e.target.checked)}
                      className="w-4 h-4 cursor-pointer accent-brand-navy"
                    />
                    {f.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* ── Main ───────────────────────────── */}
        <main className="flex-1 min-w-0">

          {/* Sort tabs */}
          <div className="bg-white border border-gray-200 rounded-xl flex overflow-x-auto mb-4">
            {sortTabs.map(({ val, label }) => (
              <button
                key={val}
                onClick={() => handleSort(val)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  sort === val
                    ? 'border-brand-navy text-brand-navy font-semibold'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Results count */}
          <p className="text-sm text-gray-500 mb-3">
            Showing <strong className="text-gray-800">{filtered.length}</strong>{' '}
            {filtered.length === 1 ? 'property' : 'properties'}
          </p>

          {/* Loading */}
          {loading && (
            <div className="flex items-center gap-3 p-8 text-gray-400 text-sm">
              <div className="w-6 h-6 border-2 border-gray-200 border-t-brand-navy rounded-full animate-spin shrink-0" />
              Loading hotels…
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
              {error}
            </div>
          )}

          {/* Hotel list */}
          <div className="flex flex-col gap-3">
            {filtered.map((h) => (
              <div
                key={h.id}
                className="bg-white border border-gray-200 rounded-xl flex overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                {/* Image */}
                <div className="w-52 shrink-0 overflow-hidden">
                  {h.image_path ? (
                    <img
                      src={`${baseUrl}/storage/${h.image_path}`}
                      alt={h.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full min-h-40 flex items-center justify-center text-5xl bg-blue-50">
                      🏨
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 p-4 flex flex-col gap-1">
                  <h2 className="text-base font-bold text-brand-navy">{h.name}</h2>
                  <p className="text-xs text-gray-500">📍 {h.address}, {h.city}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs font-medium text-green-700 bg-green-50 rounded px-2 py-0.5">
                      Free Cancellation
                    </span>
                    <span className="text-xs font-medium text-green-700 bg-green-50 rounded px-2 py-0.5">
                      Free Breakfast
                    </span>
                  </div>
                </div>

                {/* Price column */}
                <div className="w-44 shrink-0 border-l border-gray-100 p-4 flex flex-col items-end justify-between">
                  <span className="bg-green-700 text-white text-xs font-bold rounded-tl-md rounded-tr-md rounded-bl-md px-2 py-0.5">
                    4.2 ★
                  </span>
                  <div className="text-right">
                    <div className="text-xl font-extrabold text-gray-900">
                      ₹{h.price_per_night.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-400">per night</div>
                  </div>
                  <Link href={`/hotels/${h.id}`} className="block text-center w-full bg-brand-navy hover:bg-brand-navy-dark text-white text-xs font-bold py-2 rounded-lg transition-colors">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Empty state */}
          {!loading && filtered.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400 text-sm">
              No hotels found. Try adjusting your search or filters.
            </div>
          )}
        </main>
      </div>

      {/* ── Footer ─────────────────────────── */}
      <footer className="bg-white border-t border-gray-200 text-center py-4 text-xs text-gray-400 mt-auto">
        © 2026 bookMyHotel · All rights reserved
      </footer>
    </div>
  );
}
