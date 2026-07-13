import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

interface UserNavProps {
  onSearch?: (search: string) => void;
  initialSearch?: string;
  showSearch?: boolean;
}

export default function UserNav({ onSearch, initialSearch = '', showSearch = false }: UserNavProps) {
  const { user, logout, showLogin } = useAuth();
  const [search, setSearch] = useState(initialSearch);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(search);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-1 shrink-0">
          <span className="text-xl font-extrabold tracking-tight text-brand-navy">book</span>
          <span className="text-white text-sm font-extrabold px-2 py-0.5 rounded-lg bg-brand-red">
            My
          </span>
          <span className="text-xl font-extrabold tracking-tight text-brand-navy">Hotel</span>
        </Link>

        {showSearch && (
          <form
            onSubmit={handleSearch}
            className="flex flex-1 max-w-lg border border-gray-300 rounded-lg overflow-hidden ml-4"
          >
            <input
              type="text"
              placeholder="City, area or property name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 px-4 py-2 text-sm text-gray-800 outline-none bg-white"
            />
            <button
              type="submit"
              className="bg-brand-navy hover:bg-brand-navy-dark text-white text-xs font-bold px-4 transition-colors"
            >
              SEARCH
            </button>
          </form>
        )}

        <div className="flex items-center gap-4 ml-auto shrink-0">
          {user ? (
            <div className="relative">
              <button 
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-brand-navy transition-colors"
              >
                <div className="w-8 h-8 bg-brand-navy text-white rounded-full flex items-center justify-center font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:block">{user.name}</span>
                <svg className={`w-4 h-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
              
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
                  {user.role === 'admin' && (
                    <Link
                      href="/admin/hotels"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/bookings"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Bookings
                  </Link>
                  <div className="border-t border-gray-100 my-1"></div>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={showLogin}
              className="text-sm font-bold text-white bg-brand-navy hover:bg-brand-navy-dark rounded-md px-4 py-1.5 transition-colors"
            >
              Login / Create Account
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
