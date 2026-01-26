'use client';

import { Cloud, Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function CloudImport({ onImport }: { onImport: (source: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [complete, setComplete] = useState(false);

  const handleImport = (source: string) => {
    setIsProcessing(true);
    setIsOpen(false);
    
    // Simulate API delay
    setTimeout(() => {
        setIsProcessing(false);
        setComplete(true);
        onImport(source);
        
        setTimeout(() => setComplete(false), 3000);
    }, 2500);
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {isProcessing && (
           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: 20 }}
             className="absolute right-full mr-4 top-0 flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20 whitespace-nowrap"
           >
             <Loader2 className="h-4 w-4 animate-spin" />
             <span className="text-sm font-medium">Syncing from Cloud...</span>
           </motion.div>
        )}
        {complete && (
           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: 20 }}
             className="absolute right-full mr-4 top-0 flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20 whitespace-nowrap"
           >
             <CheckCircle2 className="h-4 w-4" />
             <span className="text-sm font-medium">Import Successful</span>
           </motion.div>
        )}
      </AnimatePresence>

      <Button variant="primary" glow onClick={() => setIsOpen(!isOpen)}>
        <Cloud className="h-4 w-4 mr-2" />
        Import from Cloud
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute right-0 mt-2 w-48 rounded-xl bg-card-bg border border-card-border shadow-xl overflow-hidden z-50"
          >
            <div className="p-1">
              <button 
                onClick={() => handleImport('google_drive')}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors"
              >
                <div className="h-5 w-5 bg-foreground/10 rounded flex items-center justify-center">G</div>
                Google Drive
              </button>
              <button 
                onClick={() => handleImport('dropbox')}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors"
              >
                <div className="h-5 w-5 bg-[#0061FE]/20 text-[#0061FE] rounded flex items-center justify-center font-bold">D</div>
                Dropbox
              </button>
              <div className="h-px bg-card-border my-1" />
              <button className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors">
                 <Upload className="h-4 w-4" />
                 Upload Local
              </button>
              <button 
                onClick={() => handleImport('zip')}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors"
              >
                 <div className="h-5 w-5 bg-yellow-500/20 text-yellow-500 rounded flex items-center justify-center font-bold text-xs">ZIP</div>
                 Upload Zip (Batch)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
