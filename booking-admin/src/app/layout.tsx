import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AdminGuardSimple } from '@/components/AdminGuardSimple';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Admin Panel - Hotel Booking',
  description: 'Panel de administración del sistema de reservas de hoteles',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <AdminGuardSimple>
          {children}
        </AdminGuardSimple>
      </body>
    </html>
  );
}
