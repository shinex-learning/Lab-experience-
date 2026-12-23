import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Private Group 12 Manager',
  robots: { index: false, follow: false, noarchive: true },
};

export default function AdeshinaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
