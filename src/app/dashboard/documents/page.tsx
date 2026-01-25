'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Search, Filter, MoreVertical, RefreshCw, CheckCircle2, AlertCircle, Clock, Loader2 } from 'lucide-react';
import { CloudImport } from '@/components/dashboard/CloudImport';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { RECENT_DOCUMENTS } from '@/lib/dashboard-data';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchDocuments = async () => {
    try {
        const res = await fetch('/api/documents');
        if (res.ok) {
            const data = await res.json();
            // If DB is empty, fall back to recent docs (mock) so list isn't empty initially for demo
            if (data.length === 0 && loading) {
               // Optional: keep empty if strict
            }
            setDocuments(data);
        }
    } catch (error) {
        console.error("Failed to fetch documents", error);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    // Poll for updates every 3 seconds to catch processing completions
    const interval = setInterval(fetchDocuments, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCloudImport = async (source: string) => {
    try {
        if (source === 'zip') {
             // Batch upload simulation
             for (let i = 0; i < 3; i++) { // Limit batch to 3 for demo speed
                 await fetch('/api/documents', {
                     method: 'POST',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({
                         name: `Batch_Inverse_00${i+1}.pdf`,
                         source: 'zip',
                         type: 'Invoice',
                         workflowId: 'invoice-agent'
                     })
                 });
             }
        } else {
             // Single Import
             await fetch('/api/documents', {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({
                     name: `Imported_${source === 'google_drive' ? 'GDrive' : 'Dropbox'}_Doc.pdf`,
                     source: source,
                     type: 'Invoice',
                     workflowId: 'invoice-agent'
                 })
             });
        }
        await fetchDocuments(); // Reload list immediately
    } catch (error) {
        console.error("Import failed", error);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Search documents..."
            className="w-full bg-background border border-card-border rounded-xl pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50" // focus-visible removed
          />
        </div>
        
        <div className="flex items-center gap-3">
           <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background border border-card-border text-muted-foreground hover:text-foreground transition-colors">
              <Filter className="h-4 w-4" />
              <span className="text-sm">Filter</span>
           </button>
           <CloudImport onImport={handleCloudImport} />
        </div>
      </div>

      {/* Documents Table */}
      <div className="border border-card-border rounded-2xl bg-card-bg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-card-border bg-background text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <th className="px-6 py-4">Document Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Confidence</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {loading ? (
                  <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                          Loading documents...
                      </td>
                  </tr>
              ) : documents.length === 0 ? (
                  <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                          No documents found. Import one to get started.
                      </td>
                  </tr>
              ) : documents.map((doc) => (
                <motion.tr 
                  layout
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  key={doc._id || doc.id} 
                  onClick={() => router.push(`/dashboard/documents/${doc._id || doc.id}`)}
                  className="group hover:bg-foreground/5 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-muted text-muted-foreground group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-colors">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground group-hover:text-emerald-500 transition-colors">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.summary || "Pending Analysis"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {doc.status === 'processed' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {doc.status === 'processing' && <Loader2 className="h-4 w-4 text-amber-500 animate-spin" />}
                      {doc.status === 'failed' && <AlertCircle className="h-4 w-4 text-red-500" />}
                      <span className={cn(
                        "text-xs font-medium capitalize",
                        doc.status === 'processed' ? "text-emerald-500" : 
                        doc.status === 'processing' ? "text-amber-500" : "text-red-500"
                      )}>
                        {doc.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded bg-muted text-muted-foreground text-xs font-medium">
                      {doc.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(doc.createdAt || Date.now()).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={cn("h-full rounded-full", doc.confidence > 0.9 ? "bg-emerald-500" : "bg-amber-500")} 
                          style={{ width: `${(doc.confidence || 0) * 100}%` }} 
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{Math.round((doc.confidence || 0) * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
