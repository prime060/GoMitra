import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/context/AppContext';
import { Navbar } from '@/components/common/Navbar';
import { BottomNav } from '@/components/common/BottomNav';

export const metadata: Metadata = {
  title: 'GoMitra - Cattle Healthcare Grounded in Go Sanjeevani',
  description: 'Production-ready rural cattle healthcare reference grounded strictly in verified traditional knowledge from Go Sanjeevani.',
  manifest: '/manifest.json',
  icons: {
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#16a34a',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te">
      <body className="bg-slate-100 min-h-screen text-slate-900 antialiased selection:bg-emerald-500 selection:text-white">
        <AppProvider>
          <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1 max-w-2xl w-full mx-auto">
              {children}
            </main>
            <BottomNav />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
