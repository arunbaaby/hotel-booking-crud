'use client';

import AdminGuard from '@/components/AdminGuard';
import AdminNav from '@/components/AdminNav';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  return (
    <AdminGuard>
      {/* Root: full viewport, no overflow */}
      <div className="flex h-screen overflow-hidden bg-bg-light-blue font-sans">
        {/* Sidebar — fixed height, scrolls internally if needed */}
        <AdminNav />

        {/* Right side: top bar + scrollable main content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Bar — always visible */}
          <header className="h-20 shrink-0 flex items-center justify-between px-10 bg-bg-light-blue">
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <input
                  type="text"
                  placeholder="Search for hotels, rooms..."
                  className="w-full bg-white border border-transparent rounded-full py-3 pl-12 pr-4 text-sm text-gray-700 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] transition-shadow hover:shadow-[0_4px_14px_-4px_rgba(0,0,0,0.1)]"
                />
              </div>
            </div>

            <div className="flex items-center gap-8 ml-6">
              <button className="text-gray-500 hover:text-brand-navy transition-colors relative">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-bg-light-blue"></span>
              </button>

              <div className="flex items-center gap-3">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-gray-800">{user?.name || 'Admin User'}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || 'Administrator'}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold shadow-sm">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
              </div>
            </div>
          </header>

          {/* Scrollable main content */}
          <main className="flex-1 overflow-y-auto px-10 pb-10">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
