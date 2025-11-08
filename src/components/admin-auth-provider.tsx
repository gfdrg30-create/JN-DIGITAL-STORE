
'use client';
import { ReactNode, useEffect, useState, useCallback } from 'react';
import { AdminAuthContext } from '@/lib/hooks/use-admin-auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const ADMIN_ID = 'jnmedical';
const ADMIN_PASS = '123';
const SESSION_STORAGE_KEY = 'admin-auth';

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingAdminAuth, setLoadingAdminAuth] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const storedAuth = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (storedAuth === 'true') {
      setIsAdmin(true);
    }
    setLoadingAdminAuth(false);
  }, []);

  const adminLogin = useCallback(async (id: string, pass: string): Promise<boolean> => {
    if (id === ADMIN_ID && pass === ADMIN_PASS) {
      setIsAdmin(true);
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
      toast({ title: 'Admin login successful', description: 'Welcome, admin!' });
      return true;
    }
    toast({ title: 'Admin login failed', description: 'Invalid credentials.', variant: 'destructive' });
    return false;
  }, [toast]);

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
