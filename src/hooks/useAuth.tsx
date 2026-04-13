import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getCurrentUser, createUser, loginUser, logoutUser, initializeStore, type GMHUser } from '@/lib/store';

// Shim a minimal User type that matches what components expect
interface User {
  id: string;
  email?: string;
  user_metadata: {
    full_name?: string;
    business_name?: string;
    service_type?: string;
  };
}

function toUser(u: GMHUser | null): User | null {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    user_metadata: {
      full_name: u.full_name,
      business_name: u.business_name,
      service_type: u.service_type,
    },
  };
}

interface AuthContextType {
  user: User | null;
  session: any;
  loading: boolean;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error: any; needsEmailConfirmation?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize the data store with seed data
    initializeStore();
    // Check for existing session
    const current = getCurrentUser();
    setUser(toUser(current));
    setLoading(false);
  }, []);

  const signUp = async (email: string, password: string, metadata?: any) => {
    const role = metadata?.is_mentor ? 'pro' : 'customer';
    const result = createUser(
      email,
      password,
      metadata?.full_name || '',
      role as 'customer' | 'pro',
      { business_name: metadata?.business_name, service_type: metadata?.service_type }
    );

    if (result.error) {
      return { error: { message: result.error } };
    }

    setUser(toUser(result.user));
    return { error: null, needsEmailConfirmation: false };
  };

  const signIn = async (email: string, password: string) => {
    const result = loginUser(email, password);
    if (result.error) {
      return { error: { message: result.error } };
    }
    setUser(toUser(result.user));
    return { error: null };
  };

  const signOut = async () => {
    logoutUser();
    setUser(null);
    return { error: null };
  };

  return (
    <AuthContext.Provider value={{ user, session: user ? {} : null, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
