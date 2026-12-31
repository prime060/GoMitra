'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { SidebarNav } from './SidebarNav';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

const EDITORIAL_ROUTES = ['/cows', '/library', '/nutrition', '/calendar', '/community'];

export function isEditorialPathname(pathname: string): boolean {
  return EDITORIAL_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`));
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isFullScreenRoute =
    pathname === '/' || pathname === '/vision' || pathname === '/gokul' || pathname.startsWith('/gokul/');
  const isEditorial = isEditorialPathname(pathname);

  if (isFullScreenRoute) {
    return (
      <div className="min-h-[100dvh] w-full relative z-0 overflow-hidden">
        {children}
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col relative z-0 overflow-x-clip ${
        isEditorial ? 'gm-editorial' : ''
      }`}
    >
      {/* Sharp vector-clean background ONLY on the 5 redesigned routes — completely hides orange bg.png */}
      {isEditorial && (
        <div
          className="fixed inset-0 -z-10 pointer-events-none gm-editorial-bg"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 600 400"
            className="absolute bottom-0 right-0 w-[44vw] max-w-[760px] h-auto"
            fill="none"
            preserveAspectRatio="xMaxYMax slice"
          >
            <path
              d="M600 110 C480 125 415 215 315 245 C220 274 145 255 60 400"
              stroke="#B9C9A8"
              strokeWidth="1"
              strokeOpacity="0.18"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M600 190 C500 205 440 278 345 308 C272 330 212 330 155 400"
              stroke="#B9C9A8"
              strokeWidth="1"
              strokeOpacity="0.18"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      )}

      <Navbar />
      <div className="flex-1 flex w-full">
        <SidebarNav />
        <main
          className={`flex-1 min-w-0 w-full mx-auto ${
            isEditorial ? 'max-w-[1440px]' : 'max-w-7xl'
          }`}
        >
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
