import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';

const siteUrl = 'https://lab-experience-app-eta.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Laboratory Experience',
  description:
    'A laboratory management system for students, lecturers and laboratory technologists. Explore laboratory records, equipment and related workflows.',
  applicationName: 'Laboratory Experience',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Laboratory Experience',
    title: 'Laboratory Experience',
    description:
      'A digital platform for laboratory management, equipment records and laboratory workflows.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Laboratory Experience – SEN 311 Scenario 12',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Laboratory Experience',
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
