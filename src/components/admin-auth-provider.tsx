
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
    
    // Wait until main auth is done loading and we have a user and db instance
    if (loadingAuth || !user || !db) {
        toast({
          title: 'Authentication Error',
          description: 'User data is not yet available. Please try again in a moment.',
          variant: 'destructive',
        });
        return false;
    }

    const adminUserRef = doc(db, 'admin_users', user.uid);
    const adminUserData = {
        username: ADMIN_ID,
    };
      
    try {
        // Explicitly await the setDoc operation to ensure it completes.
        await setDoc(adminUserRef, adminUserData);
        
        setIsAdmin(true);
        sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
        toast({ title: 'Admin login successful', description: 'Welcome, admin!' });

        return true;
    } catch (error) {
        // If the setDoc fails, emit a detailed permission error.
         errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: adminUserRef.path,
            operation: 'create',
            requestResourceData: adminUserData,
          })
        );
        toast({ title: 'Admin permission error', description: 'Could not set admin privileges in the database. You may not have permission to become an admin.', variant: 'destructive' });
        return false;
    }
  }, [toast, user, db, loadingAuth]);

  const adminLogout = useCallback(() => {
    setIsAdmin(false);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    toast({ title: 'Admin logged out' });
    router.push('/admin/login');
  }, [toast, router]);

  return (
    <AdminAuthContext.Provider value={{ isAdmin, loadingAdminAuth, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
