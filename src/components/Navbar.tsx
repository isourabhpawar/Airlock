'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, Zap, ShieldCheck, Box, Users, ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './dashboard/ThemeToggle';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
      scrolled ? "bg-background/80 backdrop-blur-md border-card-border py-3" : "bg-transparent border-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
            <ShieldCheck className="h-5 w-5 text-emerald-500 transition-transform group-hover:scale-110" />
            <div className="absolute inset-0 rounded-lg bg-emerald-500/20 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground text-foreground-important">
            Airlock <span className="text-emerald-500">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {/* Products Dropdown */}
          <div
            className="relative group"
            onMouseEnter={() => setActiveDropdown('products')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-2">
              Products <ChevronDown className={cn("h-4 w-4 transition-transform", activeDropdown === 'products' ? "rotate-180" : "")} />
            </button>

            <AnimatePresence>
              {activeDropdown === 'products' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-80 p-2 rounded-2xl bg-card-bg border border-card-border shadow-2xl overflow-hidden"
                >
                  <div className="p-2 space-y-1">
                    <Link href="/#products" className="flex items-start gap-3 p-3 rounded-xl hover:bg-foreground/5 transition-colors group/item">
                      <div className="mt-1 p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover/item:bg-emerald-500 group-hover/item:text-white transition-colors">
                        <Zap className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-foreground flex items-center gap-2">
                          Airlock GO! <ArrowRight className="h-3 w-3 opacity-0 group-hover/item:opacity-100 -translate-x-2 group-hover/item:translate-x-0 transition-all" />
                        </div>
                        <p className="text-xs text-muted-foreground">Instant setup, ready-to-use IDP.</p>
                      </div>
                    </Link>
                    <Link href="/#products" className="flex items-start gap-3 p-3 rounded-xl hover:bg-foreground/5 transition-colors group/item">
                      <div className="mt-1 p-1.5 rounded-lg bg-purple-500/10 text-purple-500 group-hover/item:bg-purple-500 group-hover/item:text-white transition-colors">
                        <Box className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-foreground flex items-center gap-2">
                          Airlock PRO <ArrowRight className="h-3 w-3 opacity-0 group-hover/item:opacity-100 -translate-x-2 group-hover/item:translate-x-0 transition-all" />
                        </div>
                        <p className="text-xs text-muted-foreground">Custom training & enterprise scale.</p>
                      </div>
                    </Link>
                    <Link href="/#products" className="flex items-start gap-3 p-3 rounded-xl hover:bg-foreground/5 transition-colors group/item">
                      <div className="mt-1 p-1.5 rounded-lg bg-blue-500/10 text-blue-500 group-hover/item:bg-blue-500 group-hover/item:text-white transition-colors">
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-foreground flex items-center gap-2">
                          AGENTS.LAB <ArrowRight className="h-3 w-3 opacity-0 group-hover/item:opacity-100 -translate-x-2 group-hover/item:translate-x-0 transition-all" />
                        </div>
                        <p className="text-xs text-muted-foreground">Specialized AI workforces.</p>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/#architecture" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">How it Works</Link>
          <Link href="/#security" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Security</Link>
          <Link href="/#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          {session ? (
            <Link href="/dashboard" className="text-sm font-medium text-foreground hover:text-emerald-500 transition-colors">
              <Button variant="outline" size="sm">Dashboard</Button>
            </Link>
          ) : (
            <Link href="/login" className="text-sm font-medium text-foreground hover:text-emerald-500 transition-colors">
              Login
            </Link>
          )}
          <Link href="/demo">
            <Button variant="primary" size="sm" glow>
              Try Live Demo
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden text-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-card-border"
          >
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Products</p>
                <Link href="/#products" className="block text-foreground font-medium py-2" onClick={() => setIsOpen(false)}>Airlock GO!</Link>
                <Link href="/#products" className="block text-foreground font-medium py-2" onClick={() => setIsOpen(false)}>Airlock PRO</Link>
                <Link href="/#products" className="block text-foreground font-medium py-2" onClick={() => setIsOpen(false)}>AGENTS.LAB</Link>
              </div>
              <div className="h-px bg-card-border" />
              <Link href="/#architecture" className="block text-muted-foreground hover:text-foreground transition-colors" onClick={() => setIsOpen(false)}>How it Works</Link>
              <Link href="/#security" className="block text-muted-foreground hover:text-foreground transition-colors" onClick={() => setIsOpen(false)}>Security</Link>
              <Link href="/#pricing" className="block text-muted-foreground hover:text-foreground transition-colors" onClick={() => setIsOpen(false)}>Pricing</Link>
              <div className="pt-4 flex flex-col gap-3">
                {session ? (
                  <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" className="w-full justify-center">Go to Dashboard</Button>
                  </Link>
                ) : (
                  <Link href="/login" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" className="w-full justify-center">Login</Button>
                  </Link>
                )}
                <Link href="/demo" onClick={() => setIsOpen(false)}>
                  <Button variant="primary" glow className="w-full justify-center">Try Live Demo</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
