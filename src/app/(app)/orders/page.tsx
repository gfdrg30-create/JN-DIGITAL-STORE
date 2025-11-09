'use client';

import { useEffect, useState } from 'react';
import { collection, query, onSnapshot, orderBy, where } from 'firebase/firestore';
import { useFirestore, useAuth } from '@/firebase';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ShoppingCart } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const db = useFirestore();

  useEffect(() => {
    if (!user || !db) {
        setLoading(false);
        return;
    };

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const ordersData: Order[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        ordersData.push({ 
            id: doc.id, 
            ...data,
            // Convert Firestore Timestamp to Date for client-side rendering
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        } as Order);
      });
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching orders: ", error);
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `orders`,
        operation: 'list'
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, db]);

  const getStatusVariant = (status: Order['status']) => {
    switch (status) {
      case 'Processing':
        return 'secondary';
      case 'Shipped':
        return 'default';
      case 'Delivered':
        return 'outline';
      case 'Cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
          <Card key={i}>
              <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
              </CardHeader>
              <CardContent>
              <Skeleton className="h-4 w-3/4" />
              </CardContent>
              <CardFooter>
              <Skeleton className="h-10 w-24" />
              </CardFooter>
          </Card>
          ))}
      </div>
    </div>
   );
  }

  if (orders.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
        <div className="text-center py-16">
            <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-2xl font-semibold">No Orders Yet</h2>
            <p className="mt-2 text-muted-foreground">You haven't placed any orders.</p>
            <Button asChild className="mt-6">
            <Link href="/dashboard">Start Shopping</Link>
            </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
        {orders.map((order) => (
            <Card key={order.id}>
            <CardHeader>
                <div className="flex justify-between items-start">
                <div>
                    <CardTitle className="text-lg">Order #{order.id.substring(0, 7)}</CardTitle>
                    <CardDescription>
                    {new Date(order.createdAt as any).toLocaleDateString()}
                    </CardDescription>
                </div>
                <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                </div>
            </CardHeader>
            <CardContent>
                <p className="font-medium">₹{order.total.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">{order.items.length} item(s)</p>
            </CardContent>
            <CardFooter>
                <Button asChild variant="outline">
                <Link href={`/orders/${order.id}`}>
                    <Package className="mr-2 h-4 w-4" />
                    View Details
                </Link>
                </Button>
            </CardFooter>
            </Card>
        ))}
    </div>
  );
}
