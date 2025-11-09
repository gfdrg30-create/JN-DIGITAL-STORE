'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useCart } from '@/lib/hooks/use-cart';
import { useAuth, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Truck } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Order, ShippingDetails } from '@/lib/types';
import { Textarea } from '@/components/ui/textarea';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  phone: z.string().length(10, { message: 'Phone number must be 10 digits.' }),
  address: z.string().min(10, { message: 'Address is too short.' }),
  landmark: z.string().min(3, { message: 'Please provide a landmark.' }),
  altPhone: z.string().max(20).optional().or(z.literal('')),
});

export default function DeliveryDialog() {
  const [open, setOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      landmark: '',
      altPhone: '',
    },
  });

  const handleCheckout = async (values: z.infer<typeof formSchema>) => {
    // The user object and db instance are guaranteed by the layout and provider setup.
    // A check for `user` is still good practice before using it.
    if (!user) {
      toast({
        title: 'Authentication Error',
        description: 'You must be logged in to place an order.',
        variant: 'destructive',
      });
      return;
    }

    if (cartItems.length === 0) {
      toast({
        title: 'Empty Cart',
        description: 'Your cart is empty.',
        variant: 'destructive',
      });
      return;
    }

    setIsCheckingOut(true);

    const shippingDetails: ShippingDetails = {
      name: values.name,
      phone: values.phone,
      address: values.address,
      landmark: values.landmark,
      altPhone: values.altPhone,
    };

    const orderData: Omit<Order, 'id'> = {
      userId: user.uid,
      userName: user.displayName || values.name,
      items: cartItems,
      total: cartTotal,
      status: 'Processing',
      createdAt: serverTimestamp() as any, // Cast to any to satisfy type while using server value
      trackingId: `JN${Date.now()}`,
      paymentMethod: 'Cash on Delivery',
      shippingDetails: shippingDetails,
    };

    const collectionRef = collection(db, 'orders');
    
    addDoc(collectionRef, orderData).then(docRef => {
        toast({
            title: 'Order Placed!',
            description: 'Your order has been successfully placed.',
        });

        clearCart();
        router.push(`/orders/${docRef.id}`);
        setOpen(false);
    }).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: collectionRef.path,
            operation: 'create',
            requestResourceData: orderData,
        }));
    }).finally(() => {
        setIsCheckingOut(false);
    });
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="p-6 pt-0">
          <Button className="w-full">
            <Truck className="mr-2 h-4 w-4" />
            Place Order (Cash on Delivery)
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Delivery Details</DialogTitle>
          <DialogDescription>
            Please provide your shipping information for cash on delivery.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleCheckout)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="10-digit mobile number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Address</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Your full address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="landmark"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nearby Landmark</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Near City Hospital" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="altPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alternate Phone Number (Optional)</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="Another mobile number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isCheckingOut}>
                {isCheckingOut ? 'Placing Order...' : 'Confirm Order'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
