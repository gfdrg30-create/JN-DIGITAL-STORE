'use client';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import TrackingSummary from './tracking-summary';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Home, MapPin, Phone, User } from 'lucide-react';

export default function OrderDetailsPage({ params }: { params: { orderId: string } }) {
  const { user } = useAuth();
  const db = useFirestore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !db || !params.orderId) return;

    const getOrder = async () => {
      setLoading(true);
      const docRef = doc(db, 'orders', params.orderId);
      try {
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.userId !== user.uid) {
             throw new Error("Permission denied");
          }
          setOrder({
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt.toDate(),
          } as any);
        }
      } catch (error) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'get'
        }));
      } finally {
        setLoading(false);
      }
    };

    getOrder();
  }, [user, db, params.orderId]);

  if (loading) {
    return (
        <div className="container mx-auto py-8">
            <div className="mb-6">
                <Skeleton className="h-9 w-1/3" />
                <Skeleton className="h-5 w-1/4 mt-2" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-1/2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-6 w-3/4" />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                             <Skeleton className="h-8 w-1/2" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {[...Array(2)].map((_, i) => (
                                    <div key={i} className="flex items-start py-4">
                                        <Skeleton className="h-16 w-16 rounded-md" />
                                        <div className="ml-4 flex-grow space-y-2">
                                            <Skeleton className="h-5 w-3/4" />
                                            <Skeleton className="h-4 w-1/4" />
                                        </div>
                                        <Skeleton className="h-5 w-16" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                 <div>
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-4 w-full mt-2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-24 w-full" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
  }

  if (!order) {
    return <div className="container mx-auto py-8 text-center">Order not found or you do not have permission to view it.</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Order Details</h1>
        <p className="text-muted-foreground">Order #{order.id.substring(0,7)}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p><strong>Order Date:</strong> {new Date(order.createdAt as any).toLocaleDateString()}</p>
                  <p><strong>Total:</strong> ₹{order.total.toFixed(2)}</p>
                   <p><strong>Payment:</strong> {order.paymentMethod}</p>
                </div>
                <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'}>{order.status}</Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Items Ordered</CardTitle>
            </CardHeader>
            <CardContent>
              {order.items.map((item, index) => (
                <div key={item.id}>
                  <div className="flex items-start py-4">
                    <Image src={item.imageUrl} alt={item.name} width={64} height={64} className="rounded-md" data-ai-hint={item.imageHint} />
                    <div className="ml-4 flex-grow">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  {index < order.items.length - 1 && <Separator />}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
           <Card>
            <CardHeader>
              <CardTitle>Shipping Details</CardTitle>
              <CardDescription>Address for the delivery.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start">
                  <User className="h-5 w-5 mt-0.5 text-muted-foreground"/>
                  <div className="ml-3">
                      <p className="font-medium">{order.shippingDetails.name}</p>
                  </div>
              </div>
              <div className="flex items-start">
                  <Phone className="h-5 w-5 mt-0.5 text-muted-foreground"/>
                  <div className="ml-3">
                      <p>{order.shippingDetails.phone}</p>
                      {order.shippingDetails.altPhone && <p className="text-sm text-muted-foreground">{order.shippingDetails.altPhone}</p>}
                  </div>
              </div>
              <div className="flex items-start">
                  <Home className="h-5 w-5 mt-0.5 text-muted-foreground"/>
                   <div className="ml-3">
                      <p>{order.shippingDetails.address}</p>
                   </div>
              </div>
              <div className="flex items-start">
                  <MapPin className="h-5 w-5 mt-0.5 text-muted-foreground"/>
                  <div className="ml-3">
                      <p className="text-sm text-muted-foreground">Nearby: {order.shippingDetails.landmark}</p>
                  </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Tracking Information</CardTitle>
              <CardDescription>Tracking ID: {order.trackingId}</CardDescription>
            </CardHeader>
            <CardContent>
              <TrackingSummary />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
