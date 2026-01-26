'use client';

import { useState } from 'react';
import { MousePointer2, Save, Type, Image as ImageIcon, ZoomIn, ZoomOut, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export default function TrainingPage() {
  const [labels, setLabels] = useState([
     { id: 1, name: 'Vendor Name', color: 'bg-red-500', count: 12 },
     { id: 2, name: 'Invoice Date', color: 'bg-blue-500', count: 12 },
     { id: 3, name: 'Total Amount', color: 'bg-emerald-500', count: 12 },
     { id: 4, name: 'Tax ID', color: 'bg-purple-500', count: 8 },
  ]);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
       <div className="flex items-center justify-between mb-6">
          <div>
             <h1 className="text-2xl font-bold text-foreground mb-1">Annotation Workbench</h1>
             <p className="text-muted-foreground text-sm">Train custom models by labeling your documents.</p>
          </div>
          <div className="flex gap-3">
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Check className="h-4 w-4 text-emerald-500" /> 
                <span className="text-sm font-medium text-emerald-400">Auto-Save On</span>
             </div>
             <Button variant="primary" glow>
                <Save className="h-4 w-4 mr-2" />
                Train Model
             </Button>
          </div>
       </div>

       <div className="flex-1 border border-card-border rounded-xl bg-card-bg overflow-hidden flex min-h-0">
          {/* Tools Sidebar */}
          <div className="w-14 border-r border-card-border bg-background flex flex-col items-center py-4 gap-4">
             <button className="p-2 rounded bg-emerald-500 text-white shadow shadow-emerald-500/20">
                <MousePointer2 className="h-5 w-5" />
             </button>
             <button className="p-2 rounded text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors">
                <Type className="h-5 w-5" />
             </button>
             <button className="p-2 rounded text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors">
                <ImageIcon className="h-5 w-5" />
             </button>
             <div className="h-px w-8 bg-card-border" />
             <button className="p-2 rounded text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors">
                <ZoomIn className="h-5 w-5" />
             </button>
             <button className="p-2 rounded text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors">
                <ZoomOut className="h-5 w-5" />
             </button>
          </div>
          
          {/* Canvas Area */}
          <div className="flex-1 bg-background/50 p-8 flex items-center justify-center relative overflow-hidden">
             {/* Simple visual mock of a document with bounding boxes */}
             <div className="aspect-[3/4] h-full bg-white shadow-2xl relative">
                {/* Mock Content */}
                <div className="absolute top-10 left-10 w-32 h-8 bg-slate-200" /> {/* Logo */}
                <div className="absolute top-10 right-10 w-40 h-10 border-2 border-red-500/50 bg-red-500/10">
                   <div className="absolute -top-5 left-0 px-1 bg-red-500 text-white text-[10px] font-bold">Vendor Name</div>
                </div>

                <div className="absolute top-32 left-10 w-full pr-20 space-y-4">
                   <div className="w-full h-px bg-slate-200" />
                   <div className="flex justify-between">
                      <div className="w-20 h-4 bg-slate-100" />
                      <div className="w-20 h-4 bg-slate-100" />
                      <div className="w-20 h-4 border-2 border-emerald-500/50 bg-emerald-500/10 relative">
                         <div className="absolute -top-5 right-0 px-1 bg-emerald-500 text-white text-[10px] font-bold">Total Amount</div>
                      </div>
                   </div>
                   <div className="w-full h-px bg-slate-200" />
                </div>
             </div>
          </div>

          {/* Labels Sidebar */}
          <div className="w-64 border-l border-card-border bg-background flex flex-col">
             <div className="p-4 border-b border-card-border">
                <h3 className="font-bold text-foreground text-sm">Labels</h3>
             </div>
             <div className="flex-1 overflow-y-auto p-2">
                {labels.map((label) => (
                   <div key={label.id} className="flex items-center gap-3 p-2 rounded hover:bg-foreground/5 cursor-pointer">
                      <div className={cn("h-3 w-3 rounded-full", label.color)} />
                      <div className="flex-1">
                         <p className="text-sm text-foreground">{label.name}</p>
                         <p className="text-xs text-muted-foreground">{label.count} instances</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                   </div>
                ))}
                <button className="flex items-center gap-2 px-3 py-2 w-full text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded mt-2 text-sm transition-colors">
                   <div className="h-4 w-4 border border-card-border border-dashed rounded flex items-center justify-center">+</div>
                   New Label
                </button>
             </div>
          </div>
       </div>
    </div>
  );
}
