'use client';

import { LayoutDashboard, Settings, LogOut, ChevronRight, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'FinSight', href: '/dashboard/finsight', icon: Wallet },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col w-64 border-r border-foreground/5 bg-background h-screen fixed left-0 top-0 z-50">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-foreground/5">
        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20">
          <Wallet className="h-5 w-5 text-emerald-500" />
        </div>
        <span className="text-lg font-bold tracking-tight text-foreground">
          Airlock <span className="text-emerald-500">FinSight</span>
        </span>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group',
                isActive
                  ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 ring-1 ring-emerald-500/20'
                  : 'text-foreground/60 hover:text-foreground hover:bg-foreground/5'
              )}
            >
              <item.icon className={cn('h-5 w-5', isActive ? 'text-emerald-500' : 'text-foreground/40 group-hover:text-foreground')} />
              {item.name}
              {isActive && <ChevronRight className="ml-auto h-4 w-4 text-emerald-500/50" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-foreground/10">
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-foreground/60 rounded-lg hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
