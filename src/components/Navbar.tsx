'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Wallet } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './dashboard/ThemeToggle';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { href: '/#how', label: 'How it Works' },
    { href: '/#pricing', label: 'Pricing' },
  ];

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
      scrolled ? 'bg-background/80 backdrop-blur-md border-card-border py-3' : 'bg-transparent border-transparent py-5'
    )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
            <Wallet className="h-5 w-5 text-emerald-500 transition-transform group-hover:scale-110" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">
            Airlock <span className="text-emerald-500">FinSight</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{l.label}</Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          {session ? (
            <Link href="/dashboard"><Button variant="outline" size="sm">Dashboard</Button></Link>
          ) : (
            <Link href="/login" className="text-sm font-medium text-foreground hover:text-emerald-500 transition-colors">Login</Link>
          )}
          <Link href="/login">
            <Button variant="primary" size="sm" glow>Connect Gmail</Button>
          </Link>
        </div>

        <button className="md:hidden text-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden bg-background border-b border-card-border">
            <div className="p-6 space-y-4">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block text-muted-foreground hover:text-foreground transition-colors" onClick={() => setIsOpen(false)}>{l.label}</Link>
              ))}
              <div className="pt-4 flex flex-col gap-3">
                {session ? (
                  <Link href="/dashboard" onClick={() => setIsOpen(false)}><Button variant="outline" className="w-full justify-center">Go to Dashboard</Button></Link>
                ) : (
                  <Link href="/login" onClick={() => setIsOpen(false)}><Button variant="outline" className="w-full justify-center">Login</Button></Link>
                )}
                <Link href="/login" onClick={() => setIsOpen(false)}><Button variant="primary" glow className="w-full justify-center">Connect Gmail</Button></Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
