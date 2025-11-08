'use client';
import { useAuth } from '@/lib/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarFooter } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Dna, Home, Package, ShoppingCart, User as UserIcon } from 'lucide-react';
import { Header } from '@/components/header';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/hooks/use-cart';
import { Badge } from '@/components/ui/badge';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loadingAuth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { cartCount } = useCart();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.replace('/login');
    }
  }, [user, loadingAuth, router]);

  if (loadingAuth || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Dna className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Home' },
    { href: '/cart', icon: ShoppingCart, label: 'Cart', badge: cartCount > 0 ? cartCount : null },
    { href: '/orders', icon: Package, label: 'My Orders' },
    { href: '/profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarHeader>
            <Button variant="ghost" className="flex items-center gap-2" asChild>
              <Link href="/dashboard">
                <Dna className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg">JN E-Store</span>
              </Link>
            </Button>
          </SidebarHeader>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  className="relative"
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                    {item.badge && (
                      <Badge className="absolute right-2 top-1/2 -translate-y-1/2">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{isClient && children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
