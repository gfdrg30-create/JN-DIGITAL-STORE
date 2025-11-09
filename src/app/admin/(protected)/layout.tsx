'use client';

import { useAdminAuth } from '@/lib/hooks/use-admin-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarFooter } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Dna, LogOut, Package, Users, Home } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SidebarSeparator } from '@/components/ui/sidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, loadingAdminAuth, isVerifying, adminLogout } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loadingAdminAuth && !isAdmin && !isVerifying) {
      router.replace('/admin/login');
    }
  }, [isAdmin, loadingAdminAuth, isVerifying, router]);

  if (loadingAdminAuth || isVerifying || !isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
            <Dna className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">{isVerifying ? "Verifying admin permissions..." : "Loading..."}</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: '/admin/dashboard', icon: Users, label: 'Users' },
    { href: '/admin/dashboard/products', icon: Package, label: 'Products' },
  ];
  
  const storeLink = { href: '/dashboard', icon: Home, label: 'View Store' };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarHeader>
            <Button variant="ghost" className="flex items-center gap-2" asChild>
              <Link href="/admin/dashboard">
                <Dna className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg">Admin Panel</span>
              </Link>
            </Button>
          </SidebarHeader>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild isActive={pathname === item.href}>
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
             <SidebarSeparator className="my-2" />
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href={storeLink.href} target="_blank">
                    <storeLink.icon />
                    <span>{storeLink.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
          <SidebarFooter>
             <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={adminLogout}>
                        <LogOut />
                        <span>Logout</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
             </SidebarMenu>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
