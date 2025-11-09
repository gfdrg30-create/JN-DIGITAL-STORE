
'use client';
import { ReactNode } from 'react';
import { AuthProvider as FirebaseAuthProvider } from '@/lib/hooks/use-auth';


export function AuthProvider({ children }: { children: ReactNode }) {
  
  return (
    <FirebaseAuthProvider>
        {children}
    </FirebaseAuthProvider>
  );
}
