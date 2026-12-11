import type { Metadata } from 'next';
import '../globals.css';
import { isDemoMode, siteConfig } from '@/lib/site.config';

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
  ...(isDemoMode
    ? {
        robots: {
          index: false,
          follow: false,
        },
      }
    : {}),
};

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
