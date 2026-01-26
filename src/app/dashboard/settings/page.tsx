'use client';

import { Button } from '@/components/ui/Button';
import { Copy, Eye, RefreshCw } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your workspace and API access.</p>
      </div>

      <div className="space-y-6">
        {/* Profile Section */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border">
           <h2 className="text-lg font-bold text-foreground mb-4">Profile Information</h2>
           <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                 <label className="text-sm text-muted-foreground">Full Name</label>
                 <input disabled value="Demo User" className="w-full bg-background border border-card-border rounded-lg px-4 py-2 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                 <label className="text-sm text-muted-foreground">Email Address</label>
                 <input disabled value="demo@airlock.ai" className="w-full bg-background border border-card-border rounded-lg px-4 py-2 text-muted-foreground" />
              </div>
           </div>
        </div>

        {/* API Keys */}
        <div className="p-6 rounded-2xl bg-card-bg border border-card-border">
           <div className="flex items-center justify-between mb-6">
              <div>
                 <h2 className="text-lg font-bold text-foreground">API Keys</h2>
                 <p className="text-sm text-muted-foreground">Manage your secret keys for accessing the Airlock API.</p>
              </div>
              <Button variant="outline" size="sm">
                 <RefreshCw className="h-4 w-4 mr-2" /> Roll Key
              </Button>
           </div>

           <div className="bg-background border border-card-border rounded-lg p-4 flex items-center justify-between">
              <div className="font-mono text-emerald-500 text-sm">
                 sk_live_51M...........................2x9
              </div>
              <div className="flex gap-2">
                 <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
                    <Eye className="h-4 w-4" />
                 </button>
                 <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
                    <Copy className="h-4 w-4" />
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
