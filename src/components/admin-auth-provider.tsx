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
    
    // The new security rules rely on the UID being hard-coded,
    // so we no longer need to write to the database here.
    // We just set the session flag and let the rules do the work.
    
    setIsAdmin(true);
    sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    toast({ title: 'Admin login successful' });
    
    router.refresh();
    return true;

  }, [toast, router]);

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
