
'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, User, createUserWithEmailAndPassword } from 'firebase/auth';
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
      if (sessionStorage.getItem('bumblebee-admin') === 'true') {
        setUser({ uid: 'admin-uid-placeholder' } as User);
      } else {
        setUser(user);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    // This is a placeholder for actual admin password validation.
    if (pass !== 'bumblebee-admin-password') {
        return false;
    }
    
    try {
        await signInWithEmailAndPassword(auth, 'admin-placeholder@bumblebee.com', 'fakepassword123');
    } catch (e) {
        if ((e as any).code === 'auth/user-not-found' || (e as any).code === 'auth/invalid-credential') {
            try {
                await createUserWithEmailAndPassword(auth, 'admin-placeholder@bumblebee.com', 'fakepassword123');
            } catch(createErr) {
                console.error("Failed to create placeholder user:", createErr);
                return false;
            }
        } else {
             console.error("Login failed:", e);
             return false;
        }
    }

    setUser({ uid: 'admin-uid-placeholder' } as User);
    sessionStorage.setItem('bumblebee-admin', 'true');
    return true;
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
