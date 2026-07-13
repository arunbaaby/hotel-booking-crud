'use client';

import { useAuth } from '@/context/AuthContext';
import UserNav from '@/components/UserNav';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <UserNav />
        <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
          <h1 className="text-3xl font-extrabold text-brand-navy mb-8">My Profile</h1>
          
          {user && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-brand-navy p-8 text-white flex items-center gap-6">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{user.name}</h2>
                  <p className="text-brand-navy-light opacity-90 mt-1">{user.role === 'admin' ? 'Administrator' : 'Guest'}</p>
                </div>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                    <div className="text-gray-900 font-medium text-lg">{user.name}</div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
                    <div className="text-gray-900 font-medium text-lg">{user.email}</div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Account Type</label>
                    <div className="text-gray-900 font-medium text-lg capitalize">{user.role}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
