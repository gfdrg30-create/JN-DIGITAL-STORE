'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useAuth as useFirebaseAuth, useFirestore, googleProvider } from '@/firebase';
import type { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: FirebaseUser | null;
  userData: User | null;
  loadingAuth: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const { toast } = useToast();
  const auth = useFirebaseAuth();
  const db = useFirestore();

  useEffect(() => {
    if (!auth) {
      setLoadingAuth(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        if (db) {
            const userRef = doc(db, 'users', firebaseUser.uid);
            // Always update lastSeen on auth state change for an existing user
            setDoc(userRef, { lastSeen: serverTimestamp() }, { merge: true });
            const userSnap = await getDoc(userRef);

            if (userSnap.exists()) {
                setUserData(userSnap.data() as User);
            }
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, [auth, db]);

  const signInWithGoogle = async () => {
    if (!auth || !db) return;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedInUser = result.user;
      const userRef = doc(db, 'users', signedInUser.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const newUser: User = {
          id: signedInUser.uid,
          displayName: signedInUser.displayName,
          email: signedInUser.email,
          photoURL: signedInUser.photoURL,
          lastSeen: serverTimestamp(),
        };
        await setDoc(userRef, newUser);
        setUserData(newUser);
      } else {
         await setDoc(userRef, { lastSeen: serverTimestamp() }, { merge: true });
         setUserData(userSnap.data() as User);
      }

      toast({
        title: 'Signed in successfully',
        description: `Welcome back, ${signedInUser.displayName}!`,
      });
    } catch (error) {
      console.error('Error signing in with Google: ', error);
      toast({
        title: 'Sign-in failed',
        description: 'There was a problem signing you in. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const signOut = async () => {
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      toast({
        title: 'Signed out',
        description: 'You have been successfully signed out.',
      });
    } catch (error) {
      console.error('Error signing out: ', error);
      toast({
        title: 'Sign-out failed',
        description: 'There was a problem signing you out. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loadingAuth, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}