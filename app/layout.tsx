import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Secrets - FHE Confidential Messages',
  description: 'Privacy-preserving anonymous message sharing using Fully Homomorphic Encryption',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}


