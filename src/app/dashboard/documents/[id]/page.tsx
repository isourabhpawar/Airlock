'use client';

import { RECENT_DOCUMENTS } from '@/lib/dashboard-data';
import { notFound } from 'next/navigation';
import { FileText, Bot, Download, Share2, MessageSquare, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function DocumentDetailPage({ params }: { params: { id: string } }) {
  const doc = RECENT_DOCUMENTS.find(d => d.id === params.id);
  
  if (!doc) {
    return <div className="text-foreground">Document not found via mock lookup.</div>;
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
       <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Link href="/dashboard/documents">
               <Button variant="ghost" size="sm" className="pl-0">
                 <ChevronLeft className="h-4 w-4 mr-1" /> Back
               </Button>
             </Link>
             <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
               <FileText className="h-5 w-5 text-emerald-500" />
               {doc.name}
             </h1>
             <span className="px-2 py-0.5 rounded-full bg-muted text-xs text-muted-foreground border border-card-border">
                {doc.type}
             </span>
          </div>
          <div className="flex gap-2">
             <Button variant="outline" size="sm">
               <Share2 className="h-4 w-4 mr-2" /> Share
             </Button>
             <Button variant="primary" size="sm" glow>
               <Download className="h-4 w-4 mr-2" /> Download JSON
             </Button>
          </div>
       </div>

       <div className="flex-1 grid lg:grid-cols-2 gap-6 min-h-0">
          {/* PDF Preview Pane */}
          <div className="bg-card-bg rounded-2xl border border-card-border overflow-hidden flex flex-col">
             <div className="p-3 border-b border-card-border bg-background flex items-center justify-between text-xs text-muted-foreground">
                <span>PDF Preview</span>
                <span>Page 1 of 5</span>
             </div>
             <div className="flex-1 bg-background relative flex items-center justify-center">
                 <FileText className="h-24 w-24 text-muted-foreground/20" />
                 <p className="absolute mt-32 text-muted-foreground/50 text-sm">Preview Unavailable (Mock)</p>
             </div>
          </div>

          {/* Analysis Pane */}
          <div className="flex flex-col gap-6 overflow-hidden">
             
             {/* AI Summary Card */}
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="bg-card-bg rounded-2xl border border-card-border p-6 flex flex-col"
             >
                <div className="flex items-center gap-2 mb-4">
                   <Bot className="h-5 w-5 text-emerald-500" />
                   <h3 className="font-bold text-foreground">AI Summary</h3>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-muted-foreground leading-relaxed text-sm">
                   {doc.summary}
                </div>
             </motion.div>

             {/* Extracted Data (Mock Tree) */}
             <div className="bg-card-bg rounded-2xl border border-card-border flex-1 flex flex-col min-h-0">
                <div className="p-4 border-b border-card-border">
                   <h3 className="font-bold text-foreground">Extracted Data</h3>
                </div>
                <div className="p-4 overflow-auto font-mono text-sm text-emerald-600/80 dark:text-emerald-400/80">
                   <div className="space-y-2">
                      <p><span className="text-emerald-700 dark:text-emerald-600">"document_type":</span> <span className="text-foreground">"{doc.type}"</span>,</p>
                      <p><span className="text-emerald-700 dark:text-emerald-600">"confidence_score":</span> <span className="text-amber-600 dark:text-yellow-400">{doc.confidence}</span>,</p>
                      <p><span className="text-emerald-700 dark:text-emerald-600">"processing_date":</span> <span className="text-foreground">"2024-02-14T10:30:00Z"</span>,</p>
                      <p><span className="text-emerald-700 dark:text-emerald-600">"entities":</span> [</p>
                      <div className="pl-4 border-l border-card-border space-y-1">
                          <p><span className="text-foreground">{"{"}</span></p>
                          <p className="pl-4"><span className="text-emerald-700 dark:text-emerald-600">"key":</span> <span className="text-foreground">"Vendor"</span>,</p>
                          <p className="pl-4"><span className="text-emerald-700 dark:text-emerald-600">"value":</span> <span className="text-foreground">"Barclays Bank PLC"</span></p>
                          <p><span className="text-foreground">{"},"}</span></p>
                          <p><span className="text-foreground">{"{"}</span></p>
                          <p className="pl-4"><span className="text-emerald-700 dark:text-emerald-600">"key":</span> <span className="text-foreground">"Amount"</span>,</p>
                          <p className="pl-4"><span className="text-emerald-700 dark:text-emerald-600">"value":</span> <span className="text-foreground">"10,000,000"</span></p>
                          <p><span className="text-foreground">{"}"}</span></p>
                      </div>
                      <p>]</p>
                   </div>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
}
