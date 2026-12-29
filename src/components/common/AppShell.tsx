'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { SidebarNav } from './SidebarNav';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isFullScreenRoute =
    pathname === '/' || pathname === '/vision' || pathname === '/gokul' || pathname.startsWith('/gokul/');

  if (isFullScreenRoute) {
    return (
      <div className="min-h-[100dvh] w-full relative z-0 overflow-hidden">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative z-0 overflow-x-clip">
      <Navbar />
      <div className="flex-1 flex w-full">
        <SidebarNav />
        <main className="flex-1 min-w-0 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
