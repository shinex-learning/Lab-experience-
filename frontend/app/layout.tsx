import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';

const siteUrl = 'https://lab-experience-app-eta.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Scenario 12 Equipment Booking',
  description:
    'Scenario 12 Equipment Booking is a web-based system for viewing available laboratory equipment, requesting bookings, tracking returns and reporting equipment faults.',
  applicationName: 'Scenario 12 Equipment Booking',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Scenario 12 Equipment Booking',
    title: 'Scenario 12 Equipment Booking',
    description:
      'A digital platform for laboratory management, equipment records and laboratory workflows.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Scenario 12 Equipment Booking',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Scenario 12 Equipment Booking',
    description:
      'A digital platform for laboratory management, equipment records and laboratory workflows.',
    images: ['/opengraph-image'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
