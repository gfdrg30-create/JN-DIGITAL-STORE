'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect, useState } from 'react';
import { Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc, addDoc, collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

const categories = [
    { id: 'vitamins-supplements', name: 'Vitamins & Supplements' },
    { id: 'pain-relief', name: 'Pain Relief' },
    { id: 'first-aid', name: 'First Aid' },
    { id: 'cold-flu', name: 'Cold & Flu' },
    { id: 'personal-care', name: 'Personal Care' },
    { id: 'electronic', name: 'Electronic' },
    { id: 'chemicals', name: 'Chemicals' },
];

export function ProductDialog({ open, onOpenChange, product }: ProductDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const db = useFirestore();

  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description);
      setPrice(String(product.price));
      setStock(String(product.stock));
      setCategory(product.category);
      const placeholder = PlaceHolderImages.find(p => p.imageUrl === product.imageUrl);
      if (placeholder) {
          setImage(placeholder.id);
      }
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setStock('');
      setCategory('');
      setImage('');
    }
  }, [product, open]);

  const handleSave = async () => {
    if (!name || !price || !stock || !category || !image) {
      toast({ title: 'Missing fields', description: 'Please fill out all fields.', variant: 'destructive' });
      return;
    }
    if (!db) return;
    
    setIsSaving(true);
    const selectedImage = PlaceHolderImages.find(p => p.id === image);

    const productData = {
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      category,
      imageUrl: selectedImage?.imageUrl || '',
      imageHint: selectedImage?.imageHint || '',
    };

    try {
      if (product) {
        // Update existing product
        const productRef = doc(db, 'products', product.id);
        setDoc(productRef, productData).catch(error => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: productRef.path,
            operation: 'update',
            requestResourceData: productData
          }));
        });
        toast({ title: 'Product updated', description: 'The product has been successfully updated.' });
      } else {
        // Add new product
        const collectionRef = collection(db, 'products');
        addDoc(collectionRef, productData).catch(error => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: collectionRef.path,
            operation: 'create',
            requestResourceData: productData
          }));
        });
        toast({ title: 'Product added', description: 'The new product has been successfully added.' });
      }
      onOpenChange(false);
    } catch (error) {
      // This catch is for synchronous errors, not the async promise rejection.
      toast({ title: 'Error', description: 'An unexpected error occurred.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          <DialogDescription>
            {product ? 'Make changes to the product details.' : 'Fill in the details for the new product.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Name</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Description</Label>
            <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">Price</Label>
            <Input id="price" type="number" value={price} onChange={e => setPrice(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="stock" className="text-right">Stock</Label>
            <Input id="stock" type="number" value={stock} onChange={e => setStock(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">Category</Label>
            <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                    {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
           <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="image" className="text-right">Image</Label>
            <Select value={image} onValueChange={setImage}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select an image" />
                </SelectTrigger>
                <SelectContent>
                    {PlaceHolderImages.map(img => (
                        <SelectItem key={img.id} value={img.id}>{img.description}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
