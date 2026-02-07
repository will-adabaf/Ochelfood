import type { Metadata } from 'next';
import { Playfair_Display, Manrope } from 'next/font/google';
import Header from '@/components/Header';
import BrandFooter from '@/components/BrandFooter';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Ochel Food Hub - Food Delivery',
  description: 'Ghanaian, Burgers, Pizza and more - Fast and delicious food delivery',
};

const display = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen font-[var(--font-body)] bg-brand-background text-neutral-900 flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <BrandFooter />
      </body>
    </html>
  );
}
