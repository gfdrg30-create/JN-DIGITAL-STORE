'use client';
import { useAuth } from '@/lib/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
  const { userData, loadingAuth } = useAuth();
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
  };


  if (loadingAuth || !userData) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="flex flex-col items-center text-center">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-8 w-48 mt-4" />
            <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4 p-6">
            <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
            </div>
             <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
            </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="items-center text-center">
          <Avatar className="h-24 w-24 text-3xl">
            <AvatarImage src={userData.photoURL || undefined} alt={userData.displayName || ''} />
            <AvatarFallback>{getInitials(userData.displayName)}</AvatarFallback>
          </Avatar>
          <CardTitle className="mt-4 text-2xl">{userData.displayName}</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-lg">{userData.email}</p>
            </div>
             <div>
              <p className="text-sm font-medium text-muted-foreground">User ID</p>
              <p className="text-lg font-mono text-sm">{userData.uid}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Last Seen</p>
              <p className="text-lg">
                {userData.lastSeen ? new Date(userData.lastSeen.seconds * 1000).toLocaleString() : 'N/A'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
