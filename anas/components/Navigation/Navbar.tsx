'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, User, Briefcase, Mail } from 'lucide-react';

const navItems = [
  { name: 'Home', path: '/', icon: House },
  { name: 'About', path: '/about', icon: User },
  { name: 'Projects', path: '/portfolio', icon: Briefcase },
  { name: 'Contact', path: '/contact', icon: Mail },
] as const;

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 lg:bottom-8">
      <ul className="flex w-max gap-1 rounded-2xl border border-white/70 bg-white/30 p-1.5 shadow-xl backdrop-blur-xl backdrop-saturate-150">
        {navItems.map(({ name, path, icon: Icon }) => {
          const active = pathname === path;
          return (
            <li key={path}>
              <Link href={path} aria-label={name} aria-current={active ? 'page' : undefined}
                className={`flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
                  active ? 'bg-[#ffe033] text-black' : 'text-black/70 hover:bg-white/50 hover:text-black'
                }`}>
                <Icon size={18} />
                <span className={active ? '' : 'hidden sm:inline'}>{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}