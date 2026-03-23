import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AppNav } from '@/components/layout/app-nav';

import './globals.css';

export const metadata: Metadata = {
  title: 'InsightFlow — AI product decision platform',
  description:
    'Simulate growth scenarios, identify bottlenecks, get actionable recommendations. Built for product managers who ship.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-50">
        <AppNav />
        {children}
      </body>
    </html>
  );
}
