import type { Metadata } from 'next';
import Hero from '@/components/About/Hero';

export const metadata: Metadata = { title: 'Anas Asharaf | Portfolio' };

export default function HomePage() {
  return <Hero />;
}