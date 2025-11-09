'use client';
import { createContext, useContext } from 'react';

interface AdminAuthContextType {
  isAdmin: boolean;
  loadingAdminAuth: boolean;
  isVerifying: boolean; // Add isVerifying to the context
  adminLogin: (id: string, pass: string) => Promise<boolean>;
  adminLogout: () => void;
}

export const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
