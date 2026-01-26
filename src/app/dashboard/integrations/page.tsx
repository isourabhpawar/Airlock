'use client';

import { INTEGRATIONS } from '@/lib/dashboard-data';
import { Button } from '@/components/ui/Button';
import { Check, Plus, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function IntegrationsPage() {
  return (
    <div className="space-y-8">
       <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Integrations Marketplace</h1>
          <p className="text-muted-foreground">Supercharge your workflows by connecting to your favorite tools.</p>
       </div>

       {/* Zapier Spotlight */}
       <div className="rounded-2xl bg-gradient-to-r from-[#FF4F00]/20 to-card-bg border border-[#FF4F00]/30 p-8 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="relative z-10 max-w-xl">
             <div className="flex items-center gap-3 mb-4">
               <div className="bg-[#FF4F00] text-white font-bold px-3 py-1 rounded text-xs">FEATURED</div>
               <span className="text-[#FF4F00] font-mono font-bold text-lg">Zapier</span>
             </div>
             <h2 className="text-2xl font-bold text-foreground mb-2">Connect to 5,000+ Apps instantly</h2>
             <p className="text-muted-foreground">
               Build automated workflows with Zapier. Trigger actions in Slack, Salesforce, Excel, and thousands of other apps whenever a document is processed in Airlock.
             </p>
          </div>
          <div className="relative z-10 flex flex-col gap-3 min-w-[200px]">
             <Button variant="primary" glow className="bg-[#FF4F00] hover:bg-[#FF4F00]/90 border-[#FF4F00] text-white w-full justify-center">
               Connect Zapier
               <ExternalLink className="h-4 w-4 ml-2" />
             </Button>
             <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Check className="h-3 w-3 text-emerald-500" />
                <span>Pre-built Templates available</span>
             </div>
          </div>
       </div>

       {/* App Grid */}
       <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INTEGRATIONS.filter(i => i.id !== 'zapier').map((app) => (
             <div key={app.id} className="p-6 rounded-2xl bg-card-bg border border-card-border hover:border-emerald-500/20 transition-all group">
                <div className="flex items-start justify-between mb-4">
                   <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center text-xl font-bold text-muted-foreground group-hover:text-foreground transition-colors">
                      {/* Placeholder for Logos */}
                      {app.name[0]}
                   </div>
                   {app.status === 'connected' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                         <Check className="h-3 w-3 mr-1" /> Connected
                      </span>
                   ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-card-border">
                         Available
                      </span>
                   )}
                </div>
                
                <h3 className="text-lg font-bold text-foreground mb-1">{app.name}</h3>
                <span className="text-xs text-emerald-500 font-medium">{app.category}</span>
                <p className="text-sm text-muted-foreground mt-3 mb-6 min-h-[40px]">
                   {app.description}
                </p>

                <Button 
                   variant={app.status === 'connected' ? 'outline' : 'primary'} 
                   size="sm" 
                   className={cn(
                      "w-full justify-center",
                      app.status === 'connected' ? "bg-background border-card-border" : ""
                   )}
                >
                   {app.status === 'connected' ? 'Manage Connection' : 'Connect App'}
                </Button>
             </div>
          ))}
       </div>
    </div>
  );
}
