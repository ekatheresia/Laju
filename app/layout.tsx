import type { Metadata } from 'next';
import './globals.css';
import { AppLayout } from '@/components/layout/AppLayout';

export const metadata: Metadata = {
  title: 'FitTrack — Your Fitness Dashboard',
  description: 'Track workouts, nutrition, sleep, weight and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-900 text-slate-100 antialiased">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
