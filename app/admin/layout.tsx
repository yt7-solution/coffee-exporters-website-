import type { Metadata } from 'next';
import '../globals.css';
import { dmSerifDisplay, manrope } from '@/lib/fonts';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Export Desk Admin | Buna Ridge Coffee Export',
  description: 'Internal export operations portal.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn(dmSerifDisplay.variable, manrope.variable)}>
      <body
        className="min-h-[100svh] bg-cream text-espresso antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
