'use client';

import { ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left Pane - Form */}
      <div className="flex flex-col justify-center w-full max-w-xl px-4 sm:px-6 lg:px-8 border-r border-card-border relative bg-background z-10">
        <div className="w-full max-w-sm mx-auto">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-12 group">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 transition-all group-hover:bg-emerald-500/20 group-hover:ring-emerald-500/50">
              <ShieldCheck className="h-5 w-5 text-emerald-500 transition-transform group-hover:scale-110" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Airlock <span className="text-emerald-500">FinSight</span>
            </span>
          </Link>
          
          {children}
        </div>
      </div>

      {/* Right Pane - Visuals */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-muted justify-center items-center">
        {/* Background Network Animation */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-violet-500/10 dark:from-emerald-500/10 dark:to-violet-500/10" />
        
        <div className="relative text-center max-w-lg px-8">
           <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="mb-8"
           >
             <div className="w-64 h-64 mx-auto rounded-full bg-emerald-500/5 ring-1 ring-emerald-500/20 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border border-emerald-500/10 animate-ping opacity-20 duration-[3s]" />
                <ShieldCheck className="w-32 h-32 text-emerald-500/40" />
             </div>
           </motion.div>
            <h2 className="text-3xl font-bold text-foreground mb-4">Read-only. By design.</h2>
            <p className="text-muted-foreground text-lg">
              FinSight connects to Gmail with a read-only scope — it can read your bank and UPI alerts, but it can never send, delete or change your mail.
            </p>
        </div>
      </div>
    </div>
  );
}
