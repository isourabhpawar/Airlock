'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Save, Sparkles, Bot } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';

interface SchemaBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  workflowName: string;
}

export function SchemaBuilder({ isOpen, onClose, workflowName }: SchemaBuilderProps) {
  const [fields, setFields] = useState([
    { name: 'Invoice Number', type: 'String', description: 'Unique identifier for the invoice' },
    { name: 'Total Amount', type: 'Currency', description: 'Grand total including tax' },
    { name: 'Due Date', type: 'Date', description: 'Payment deadline' },
  ]);
  
  const [geminiPrompt, setGeminiPrompt] = useState('Extract the invoice fields with high precision, focusing on line items table.');

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-2xl bg-card-bg border border-card-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-card-border bg-background/50">
               <div>
                 <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                   Configure Schema: <span className="text-emerald-500">{workflowName}</span>
                 </h2>
                 <p className="text-xs text-muted-foreground">Define the structure your AI agent should extract.</p>
               </div>
               <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
                 <X className="h-5 w-5" />
               </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
               
               {/* Gemini Prompt Tuning */}
               <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                     <Bot className="h-4 w-4 text-emerald-500" />
                     Gemini System Instruction
                  </div>
                  <div className="relative">
                    <textarea 
                      value={geminiPrompt}
                      onChange={(e) => setGeminiPrompt(e.target.value)}
                      className="w-full h-24 bg-background border border-emerald-500/30 rounded-lg p-3 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-600 resize-none"
                    />
                    <div className="absolute bottom-3 right-3">
                       <Sparkles className="h-4 w-4 text-emerald-500/50" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Provide context to the Gemini 1.5 Pro model to improve extraction accuracy for edge cases.
                  </p>
               </div>
               
               {/* Fields List */}
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <h3 className="text-sm font-semibold text-foreground">Extraction Fields</h3>
                     <Button size="sm" variant="outline" className="h-7 text-xs">
                       <Plus className="h-3 w-3 mr-1" /> Add Field
                     </Button>
                  </div>
                  
                  <div className="space-y-2">
                     {fields.map((field, idx) => (
                       <div key={idx} className="flex gap-2 items-start group">
                          <input 
                            value={field.name} 
                            className="bg-background border border-card-border rounded px-2 py-1.5 text-sm text-foreground focus:border-emerald-500/50 focus:outline-none w-1/3" 
                          />
                          <select className="bg-background border border-card-border rounded px-2 py-1.5 text-sm text-muted-foreground focus:border-emerald-500/50 focus:outline-none w-24">
                             <option>{field.type}</option>
                             <option>Number</option>
                             <option>Boolean</option>
                          </select>
                          <input 
                            value={field.description} 
                            className="bg-background border border-card-border rounded px-2 py-1.5 text-sm text-muted-foreground focus:border-emerald-500/50 focus:outline-none flex-1" 
                          />
                          <button className="p-1.5 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                             <Trash2 className="h-4 w-4" />
                          </button>
                       </div>
                     ))}
                  </div>
               </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-card-border bg-background/30 flex justify-end gap-3">
               <Button variant="ghost" onClick={onClose}>Cancel</Button>
               <Button variant="primary" glow onClick={onClose}>
                 <Save className="h-4 w-4 mr-2" /> Save Configuration
               </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
