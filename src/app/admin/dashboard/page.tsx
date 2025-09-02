
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { BumblebeeLogo } from '@/components/icons';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const isAdmin = localStorage.getItem('isAdminAuthenticated');
    if (isAdmin !== 'true') {
      router.replace('/admin');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    router.push('/admin');
  };
  
  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col bg-background">
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
              <BumblebeeLogo className="h-8 w-8" />
              <h1 className="font-headline text-xl font-bold">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-2">
              <ThemeSwitcher />
              <Button variant="outline" onClick={handleLogout}>Logout</Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="container mx-auto">
            {/* The symptom checker statistics section has been removed. */}
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
