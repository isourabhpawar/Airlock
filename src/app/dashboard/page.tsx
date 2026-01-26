'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DASHBOARD_STATS, RECENT_DOCUMENTS } from '@/lib/dashboard-data';
import { FileText, CheckCircle2, AlertTriangle, XCircle, ChevronRight } from 'lucide-react';
import Link from 'next/link';

function StatsCard({ stat }: { stat: typeof DASHBOARD_STATS[0] }) {
  const Icon = stat.trend === 'up' ? TrendingUp : stat.trend === 'down' ? TrendingDown : Minus;
  const color = stat.trend === 'up' ? 'text-emerald-500' : stat.trend === 'down' ? 'text-red-500' : 'text-muted-foreground';

  return (
    <div className="p-6 rounded-2xl bg-card-bg border border-card-border hover:border-foreground/10 transition-colors">
      <p className="text-sm font-medium text-muted-foreground mb-2">{stat.label}</p>
      <div className="flex items-end justify-between">
        <h3 className="text-3xl font-bold text-foreground">{stat.value}</h3>
        <div className={cn("flex items-center text-xs font-medium bg-background px-2 py-1 rounded-full", color)}>
          <Icon className="h-3 w-3 mr-1" />
          {stat.change}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    processed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    review_required: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    error: "bg-red-500/10 text-red-400 border-red-500/20",
  };
  
  const icon = {
    processed: CheckCircle2,
    review_required: AlertTriangle,
    error: XCircle,
  }[status] || FileText;

  const labels = {
    processed: "Processed",
    review_required: "Review Needed",
    error: "Failed",
  };

  const Icon = icon;

  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", styles[status as keyof typeof styles])}>
      <Icon className="h-3 w-3 mr-1.5" />
      {labels[status as keyof typeof styles] || status}
    </span>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Overview</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening with your documents.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DASHBOARD_STATS.map((stat) => (
          <StatsCard key={stat.label} stat={stat} />
        ))}
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl bg-card-bg border border-card-border overflow-hidden">
        <div className="p-6 border-b border-card-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Recent Documents</h2>
          <Link href="/dashboard/documents" className="text-sm text-emerald-500 hover:text-emerald-400 flex items-center">
            View All <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-muted-foreground font-medium">
              <tr>
                <th className="px-6 py-4">Document Name</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border mx-auto">
              {RECENT_DOCUMENTS.slice(0, 5).map((doc) => (
                <tr key={doc.id} className="hover:bg-foreground/5 transition-colors cursor-pointer group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded bg-muted text-muted-foreground group-hover:bg-foreground/10 group-hover:text-foreground transition-colors">
                        <FileText className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-foreground group-hover:text-emerald-500 transition-colors">
                        {doc.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{doc.type}</td>
                  <td className="px-6 py-4 text-muted-foreground">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="px-6 py-4 text-muted-foreground/60">{doc.date}</td>
                  <td className="px-6 py-4 text-muted-foreground">
                    <div className="flex items-center gap-2">
                       <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full", doc.confidence > 0.9 ? "bg-emerald-500" : doc.confidence > 0.7 ? "bg-yellow-500" : "bg-red-500")}
                            style={{ width: `${doc.confidence * 100}%` }}
                          />
                       </div>
                       <span className="text-xs">{(doc.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
