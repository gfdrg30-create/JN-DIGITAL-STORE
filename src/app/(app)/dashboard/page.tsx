import ProductList from './product-list';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome to JN Medical Store</h1>
        <p className="text-muted-foreground">Your one-stop shop for all medical needs.</p>
      </div>
      
      <ProductList />

    </div>
  );
}
