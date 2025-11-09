'use client';

import { firebaseConfig } from '@/firebase/config';
import { GoogleAuthProvider } from 'firebase/auth';

// This file is now much simpler. It just exports what's needed.

const googleProvider = new GoogleAuthProvider();

export { googleProvider, firebaseConfig };

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './errors';
export * from './error-emitter';