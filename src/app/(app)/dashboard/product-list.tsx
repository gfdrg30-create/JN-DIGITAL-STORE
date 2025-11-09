'use client';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { Product, Category } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from './product-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Pill, CircuitBoard, FlaskConical, LayoutGrid, HeartPulse, PlusSquare, Thermometer } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const categories: Category[] = [
    { id: 'all', name: 'All', icon: 'LayoutGrid' },
    { id: 'vitamins-supplements', name: 'Vitamins & Supplements', icon: 'Pill' },
    { id: 'pain-relief', name: 'Pain Relief', icon: 'Pill' },
    { id: 'first-aid', name: 'First Aid', icon: 'PlusSquare' },
    { id: 'cold-flu', name: 'Cold & Flu', icon: 'Thermometer' },
    { id: 'personal-care', name: 'Personal Care', icon: 'HeartPulse' },
    { id: 'electronic', name: 'Electronic', icon: 'CircuitBoard' },
    { id: 'chemicals', name: 'Chemicals', icon: 'FlaskConical' },
];

const categoryIcons: { [key: string]: React.ElementType } = {
  Pill,
  CircuitBoard,
  FlaskConical,
  LayoutGrid,
  HeartPulse,
  PlusSquare,
  Thermometer
};

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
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

  const filteredProducts = activeTab === 'all'
    ? products
    : products.filter(p => p.category === activeTab);
    
  const displayCategories = categories.filter(category => {
      if (category.id === 'all') return true;
      return products.some(p => p.category === category.id);
  });


  if (loading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-10 w-full" />
        </div>
        <Card>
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
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
      <TabsList className="flex flex-wrap h-auto">
        {displayCategories.map(category => {
            const Icon = categoryIcons[category.icon];
            return (
                <TabsTrigger key={category.id} value={category.id} className="flex-shrink-0">
                    {Icon && <Icon className="mr-2 h-4 w-4" />}
                    {category.name}
                </TabsTrigger>
            )
        })}
      </TabsList>
        <Card>
            <CardHeader>
                <CardTitle>
                    {categories.find(c => c.id === activeTab)?.name}
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </CardContent>
        </Card>
    </Tabs>
  );
}
