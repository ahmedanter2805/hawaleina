import React from 'react';
import { Navigate } from 'react-router-dom';
import { Loading } from '../components/Loading';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useAuth();
  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#FAF5EA] flex items-center justify-center">
        <Loading message="Checking session..." />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <div className="min-h-dvh bg-[#FAF5EA] flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

export function StaffRoute({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useAuth();
  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#FAF5EA] flex items-center justify-center">
        <Loading message="Checking permissions..." />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'staff') {
    return <Navigate to="/home" replace />;
  }
  return (
    <div className="min-h-dvh bg-[#FAF5EA] flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
