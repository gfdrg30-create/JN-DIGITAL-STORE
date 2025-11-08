'use client';
import { useAuth } from '@/lib/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Dna } from 'lucide-react';

export default function HomePage() {
  const { user, loadingAuth } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loadingAuth) {
      if (user) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [user, loadingAuth, router]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background text-primary">
      <Dna className="h-16 w-16 animate-spin" />
      <p className="mt-4 text-lg font-semibold">Loading JN Medical Store</p>
    </div>
  );
}
