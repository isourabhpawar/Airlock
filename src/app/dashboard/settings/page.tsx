'use client';

import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const { data: session } = useSession();

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-muted-foreground">Your FinSight account and Gmail connection.</p>
      </div>

      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border">
          <h2 className="text-lg font-bold text-foreground mb-4">Profile Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Full Name</label>
              <input disabled value={session?.user?.name || ''} placeholder="—" className="w-full bg-background border border-card-border rounded-lg px-4 py-2 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Email Address</label>
              <input disabled value={session?.user?.email || ''} placeholder="—" className="w-full bg-background border border-card-border rounded-lg px-4 py-2 text-muted-foreground" />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-card-bg border border-card-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2"><MailCheck className="h-5 w-5 text-emerald-500" /> Gmail Connection</h2>
              <p className="text-sm text-muted-foreground mt-1">FinSight reads bank, UPI and card alert emails from this inbox to build your dashboard.</p>
            </div>
            <Link href="/dashboard/finsight"><Button variant="outline" size="sm"><RefreshCw className="h-4 w-4 mr-2" /> Sync Now</Button></Link>
          </div>
          <div className="bg-background border border-card-border rounded-lg p-4 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-500 mt-0.5" />
            <p className="text-sm text-muted-foreground leading-6">
              Access is <span className="text-foreground font-medium">read-only</span> (the <span className="font-mono text-xs">gmail.readonly</span> scope). FinSight can never send, delete or change your mail.
              You can revoke access any time at myaccount.google.com → Security → Third-party access.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
