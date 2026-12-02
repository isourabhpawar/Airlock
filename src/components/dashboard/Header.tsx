'use client';

import { useSession } from 'next-auth/react';
import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from './ThemeToggle';

export function DashboardHeader() {
  const { data: session } = useSession();

  return (
    <header className="flex h-16 items-center justify-between border-b border-foreground/5 bg-background/80 backdrop-blur-xl px-6 lg:px-8 sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search transactions or merchants..."
            className="w-full h-9 rounded-lg bg-foreground/5 border border-foreground/10 pl-9 pr-4 text-sm text-foreground placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <button className="relative p-2 text-slate-400 hover:text-foreground transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-foreground/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-foreground">{session?.user?.name}</p>
            <p className="text-xs text-slate-500">{session?.user?.email}</p>
          </div>
          <div className="h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-sm ring-1 ring-emerald-500/50">
            {session?.user?.image ? (
              <img src={session.user.image} alt="Profile" className="h-full w-full rounded-full object-cover" />
            ) : (
              <span className="text-emerald-500">{session?.user?.name?.[0] || 'U'}</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
