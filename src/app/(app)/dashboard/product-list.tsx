'use client';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { Product, Category } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from './product-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Pill } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const categories: Category[] = [
    { id: 'vitamins-supplements', name: 'Vitamins & Supplements', icon: 'Pill' },
    { id: 'pain-relief', name: 'Pain Relief', icon: 'Pill' },
    { id: 'first-aid', name: 'First Aid', icon: 'PlusSquare' },
    { id: 'cold-flu', name: 'Cold & Flu', icon: 'Thermometer' },
    { id: 'personal-care', name: 'Personal Care', icon: 'HeartPulse' },
];


export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const db = useFirestore();

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'products'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const productsData: Product[] = [];
      querySnapshot.forEach((doc) => {
        productsData.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(productsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching products: ", error);
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'products',
        operation: 'list'
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db]);
  
  const productsByCategory = (categoryId: string) => {
      return products.filter(p => p.category === categoryId);
  }

  if (loading) {
    return (
      <div className="space-y-8">
        {categories.map(category => (
          <Card key={category.id}>
             <CardHeader>
                <Skeleton className="h-8 w-1/4" />
             </CardHeader>
             <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="space-y-2">
                        <Skeleton className="h-40 w-full" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                ))}
             </CardContent>
          </Card>
        ))}
      </div>
    );
  }
  
  if (products.length === 0 && !loading) {
      return (
         <Alert>
          <Pill className="h-4 w-4" />
          <AlertTitle>No Products Found</AlertTitle>
          <AlertDescription>
            There are currently no products available. Please check back later.
          </AlertDescription>
        </Alert>
      )
  }

  return (
    <div className="space-y-8">
        {categories.map(category => {
            const categoryProducts = productsByCategory(category.id);
            if (categoryProducts.length === 0) return null;
            return (
                <Card key={category.id}>
                    <CardHeader>
                        <CardTitle>{category.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                        {categoryProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </CardContent>
                </Card>
            )
        })}
    </div>
  );
}
