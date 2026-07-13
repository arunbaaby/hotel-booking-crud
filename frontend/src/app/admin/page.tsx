'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getHotels, getRooms, Hotel } from '@/lib/adminApi';

export default function AdminHome() {
  const [hotelCount, setHotelCount] = useState<number | null>(null);
  const [roomCount, setRoomCount] = useState<number | null>(null);
  const [recentHotels, setRecentHotels] = useState<Hotel[]>([]);

  useEffect(() => {
    getHotels().then((h) => {
      setHotelCount(h.length);
      setRecentHotels(h.slice(-3).reverse()); // Just grab a few for the demo
    }).catch(() => setHotelCount(0));
    
    getRooms().then((r) => {
      setRoomCount(r.length);
    }).catch(() => setRoomCount(0));
  }, []);

  return (
    <div className="max-w-7xl">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Overview Card */}
          <div className="bg-white rounded-[1.25rem] p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-3">
                Overview 
                <span className="bg-blue-100 text-brand-navy text-xs font-bold px-2 py-0.5 rounded-md">Updates</span>
              </h2>
            </div>
            
            <p className="text-sm text-gray-500 mb-6">Summary of your properties and rooms</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-bg-light-blue rounded-xl p-5 border border-dashed border-gray-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Hotels</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {hotelCount === null ? '-' : hotelCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-sm">
                  🏨
                </div>
              </div>
              
              <div className="bg-bg-light-blue rounded-xl p-5 border border-dashed border-gray-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Rooms</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {roomCount === null ? '-' : roomCount}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-sm">
                  🛏️
                </div>
              </div>
            </div>
          </div>

          {/* Properties List Card */}
          <div className="bg-white rounded-[1.25rem] p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">Recent Hotels</h2>
              <div className="text-sm font-medium text-gray-500 flex items-center gap-1">
                {recentHotels.length} <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </div>
            
            <p className="text-sm text-gray-500 mb-4">Latest added properties</p>
            
            <div className="flex flex-col gap-4">
              {recentHotels.map((h) => (
                <div key={h.id} className="border border-gray-100 rounded-xl p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-bg-light-blue text-brand-navy flex items-center justify-center font-bold text-lg">
                      {h.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900">{h.name}</h3>
                      <p className="text-sm text-gray-500">{h.city}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2.5 py-1 rounded-md">
                      ACTIVE
                    </span>
                    <Link href="/admin/hotels" className="text-sm font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-lg border border-gray-200 transition-colors">
                      View
                    </Link>
                  </div>
                </div>
              ))}
              
              {recentHotels.length === 0 && hotelCount !== null && (
                 <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-sm">
                   No recent hotels found.
                 </div>
              )}
            </div>
          </div>
          
        </div>
        
        {/* Right Sidebar Area */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
          <div className="bg-white rounded-[1.25rem] p-6 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
              Quick Actions
            </h3>
            
            <div className="flex flex-col gap-3">
              <Link href="/admin/hotels" className="flex items-center justify-between p-3 rounded-xl hover:bg-bg-light-blue group transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-brand-navy flex items-center justify-center">🏨</div>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-brand-navy">Manage Hotels</span>
                </div>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded">Go</span>
              </Link>
              
              <Link href="/admin/rooms" className="flex items-center justify-between p-3 rounded-xl hover:bg-bg-light-blue group transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">🛏️</div>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-brand-navy">Manage Rooms</span>
                </div>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded">Go</span>
              </Link>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
