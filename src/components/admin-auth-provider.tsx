'use client';
import { ReactNode, useEffect, useState, useCallback } from 'react';
import { AdminAuthContext } from '@/lib/hooks/use-admin-auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const ADMIN_ID = 'jnmedical';
const ADMIN_PASS = '123';
const SESSION_STORAGE_KEY = 'admin-auth';

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingAdminAuth, setLoadingAdminAuth] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { user, loadingAuth } = useAuth();
  const db = useFirestore();

  useEffect(() => {
    try {
      const storedAuth = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (storedAuth === 'true') {
        setIsAdmin(true);
      }
    } catch (e) {
      // sessionStorage is not available
    }
    setLoadingAdminAuth(false);
  }, []);

  const adminLogin = useCallback(async (id: string, pass: string): Promise<boolean> => {
    if (id !== ADMIN_ID || pass !== ADMIN_PASS) {
      toast({ title: 'Admin login failed', description: 'Invalid credentials.', variant: 'destructive' });
      return false;
    }
    
    if (loadingAuth || !user || !db) {
      toast({
        title: 'Authentication Error',
        description: 'User data is not yet available. Please sign in with Google first and try again.',
        variant: 'destructive',
      });
      return false;
    }
    
    // For this approach, we assume a custom claim is set on the backend.
    // We will just set the local session state.
    setIsAdmin(true);
    sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    toast({ title: 'Admin login successful', description: 'Welcome, admin! Refreshing to apply permissions...' });
    
    // Force a reload to get the new token with the custom claim.
    router.refresh();

    return true;

  }, [toast, user, db, loadingAuth, router]);

  const adminLogout = useCallback(() => {
    setIsAdmin(false);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    toast({ title: 'Admin logged out' });
    router.push('/admin/login');
  }, [toast, router]);

  return (
    <AdminAuthContext.Provider value={{ isAdmin, loadingAdminAuth, isVerifying, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
