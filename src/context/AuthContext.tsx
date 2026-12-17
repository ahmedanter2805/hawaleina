import React, { createContext, useContext, useEffect, useState } from 'react';
import { getUserProfile, subscribeToAuthState } from '../services/auth';
import { UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((profile) => {
      setUser(profile);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (!user?.uid) return;
    const latest = await getUserProfile(user.uid);
    if (latest) {
      setUser(latest);
    }
  };

  return (
    <AuthContext.Provider value={{ user, authLoading, setUser, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
