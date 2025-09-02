
'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { app } from '@/lib/firebase'; // Ensure you have this export from your firebase config

const auth = getAuth(app);

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    try {
        // This is a placeholder for actual admin password validation.
        // In a real app, you would use a secure backend check.
        if (pass === 'bumblebee-admin-password') {
            const { user } = await signInWithEmailAndPassword(auth, 'admin-placeholder@bumblebee.com', 'fakepassword123');
            // This is a simulated login. In a real scenario, you'd have a proper user.
            // For now we create a mock user session.
            const mockUser = { ...user, email: 'admin@bumblebee.com' } as User;
            setUser(mockUser);
            sessionStorage.setItem('bumblebee-admin', 'true');
            return true;
        }
        return false;
    } catch(e) {
         if ((e as any).code === 'auth/invalid-credential' || (e as any).code === 'auth/user-not-found') {
             try {
                const { user } = await auth.createUserWithEmailAndPassword('admin-placeholder@bumblebee.com', 'fakepassword123');
                const mockUser = { ...user, email: 'admin@bumblebee.com' } as User;
                setUser(mockUser);
                sessionStorage.setItem('bumblebee-admin', 'true');
                return true;
             } catch(createErr) {
                console.error("Failed to create placeholder user:", createErr);
                return false;
             }
        }
        console.error("Login failed:", e);
        return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    sessionStorage.removeItem('bumblebee-admin');
    setUser(null);
  };
  
   useEffect(() => {
    // Check session storage on initial load
    if (sessionStorage.getItem('bumblebee-admin') === 'true') {
       // A mock user object for the session
       setUser({ uid: 'admin-uid-placeholder' } as User);
    }
    setLoading(false);
  }, []);


  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
