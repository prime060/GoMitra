import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/context/AppContext';
import { AppShell } from '@/components/common/AppShell';

export const metadata: Metadata = {
  title: 'GoMitra - Traditional Cattle Healthcare & Care Guide',
  description: 'Production-ready rural cattle healthcare reference grounded strictly in verified traditional ethnoveterinary knowledge.',
  manifest: '/manifest.json',
  icons: {
    apple: '/images/logo.png',
    icon: '/images/logo.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#FFBC4C',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="te">
      <body className="min-h-screen text-[#382820] antialiased selection:bg-[#FFBC4C] selection:text-[#382820] bg-fixed bg-cover bg-center bg-no-repeat font-sans" style={{ backgroundImage: "url('/images/bg.png')" }}>
        {/* Fixed Permanent Background Underlay */}
        <div 
          className="fixed inset-0 -z-50 pointer-events-none bg-fixed bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/bg.png')" }}
          aria-hidden="true"
        />
        <AppProvider>
          <AppShell>
            {children}
          </AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
