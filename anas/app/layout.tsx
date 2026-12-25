import type { Metadata } from 'next';
import { Anton, Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navigation/Navbar';

const body = Inter({ subsets: ['latin'] });
const heading = Anton({ subsets: ['latin'], weight: '400' });

const SITE_URL = 'https://anasey.vercel.app'; // change to your live address
const title = 'Anas | Developer, Designer, Digital Marketer';
const description =
  'Professional portfolio of Anas Puthukkolli — full stack developer, UI/UX designer and digital marketer.';
const banner = '/images/profile/banner.png';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  keywords: 'Anas, Full Stack Developer, React, Django, Web Developer, UI/UX',
  authors: [{ name: 'Anas Puthukkolli' }],
  creator: 'Anas Puthukkolli',
  icons: { icon: '/images/logo.png' },
  openGraph: {
    title,
    description,
    url: '/',
    siteName: 'Anas Puthukkolli',
    type: 'website',
    images: [{ url: banner, alt: 'Anas Puthukkolli portfolio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [banner],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${body.className} antialiased`} style={{ background: '#fffbe6', color: '#111' }}>
        <style>{`h1, h2 { font-family: ${heading.style.fontFamily}; font-weight: 400 !important; }`}</style>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}