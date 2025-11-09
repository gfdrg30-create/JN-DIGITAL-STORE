'use client';
import Image from 'next/image';
import { useCart } from '@/lib/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Trash2, Truck } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Order } from '@/lib/types';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const db = useFirestore();

  const handleCheckout = async () => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to place an order.",
        variant: "destructive"
      });
      return;
    }
    
    if (cartItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Your cart is empty.",
        variant: "destructive"
      });
      return;
    }

    if (!db) return;

    setIsCheckingOut(true);

    const orderData: Omit<Order, 'id'> = {
      userId: user.uid,
      items: cartItems,
      total: cartTotal,
      status: 'Processing',
      createdAt: serverTimestamp() as any, // Cast to any to satisfy type while using server value
      trackingId: `JN${Date.now()}`,
      paymentMethod: 'Cash on Delivery',
    };

    const collectionRef = collection(db, 'users', user.uid, 'orders');

    try {
      const docRef = await addDoc(collectionRef, orderData);
      
      toast({
        title: "Order Placed!",
        description: "Your order has been successfully placed.",
      });
      
      clearCart();
      router.push(`/orders/${docRef.id}`);
    } catch (error) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'create',
        requestResourceData: orderData,
      }));
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Your Shopping Cart</h1>
      {cartItems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12 space-y-4">
            <ShoppingCart className="h-16 w-16 text-muted-foreground" />
            <p className="text-xl text-muted-foreground">Your cart is empty.</p>
            <Button asChild>
              <Link href="/dashboard">Start Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center p-4">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="rounded-md object-cover border"
                        data-ai-hint={item.imageHint}
                      />
                      <div className="ml-4 flex-grow">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value, 10))}
                          className="w-16 h-9 text-center"
                        />
                        <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={handleCheckout} disabled={isCheckingOut}>
                  <Truck className="mr-2 h-4 w-4" />
                  {isCheckingOut ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
