'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const { toast } = useToast();
  
  // These hooks will now reliably provide the auth and firestore instances
  // because FirebaseProvider is correctly set up in the root layout.
  const auth = useFirebaseAuth();
  const db = useFirestore();

  useEffect(() => {
    // We no longer need to check if auth or db are null, 
    // as the provider pattern guarantees they are available.
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        try {
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                // Update lastSeen on every auth state change for an existing user
                await setDoc(userRef, { lastSeen: serverTimestamp() }, { merge: true });
                setUserData(userSnap.data() as User);
            } else {
                 // This case handles user creation if they don't exist in Firestore yet
                const newUser: User = {
                    id: firebaseUser.uid,
                    displayName: firebaseUser.displayName,
                    email: firebaseUser.email,
                    photoURL: firebaseUser.photoURL,
                    lastSeen: serverTimestamp(),
                };
                await setDoc(userRef, newUser);
                setUserData(newUser);
            }
        } catch (error) {
            console.error("Error fetching or updating user document:", error);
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
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // The onAuthStateChanged listener will handle user creation/update.
      toast({
        title: 'Signed in successfully',
        description: `Welcome, ${result.user.displayName}!`,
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