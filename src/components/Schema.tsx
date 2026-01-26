'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Code2, ArrowRight } from 'lucide-react';

const codeSnippet = `{
  "invoice_id": "INV-2024-001",
  "date": "2024-11-24",
  "vendor": {
    "name": "Acme Corp",
    "address": "123 Tech Blvd, CA"
  },
  "items": [
    {
      "description": "Server Maintenance",
      "quantity": 1,
      "amount": 1240.50
    }
  ],
  "total": 1240.50,
  "confidence_score": 0.99
}`;

export function Schema() {
    const [activeTab, setActiveTab] = useState<'pdf' | 'json'>('json');

    return (
        <section className="py-24 bg-background relative">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    {/* Left Side: Explanation */}
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-6">
                            AI Speed. <span className="text-violet-500">Human Precision.</span>
                        </h2>
                        <p className="text-lg text-muted-foreground mb-8">
                            Our AI is 99% accurate. For the 1%, our 'Review Station' lets your team verify low-confidence fields in seconds. Click on the PDF, fill the field. Done.
                        </p>

                        <div className="flex items-center gap-4 p-4 rounded-xl bg-card-bg border border-card-border">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <FileText className="h-5 w-5" />
                                <span className="font-mono text-sm">Input: PDF/Image</span>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground/40" />
                            <div className="flex items-center justify-between p-3 rounded-lg bg-muted border border-card-border">
                                <span className="text-sm text-muted-foreground">Date</span>
                                <span className="text-sm text-foreground font-medium">Nov 24, 2025</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Interactive Code Block */}
                    <div className="relative">
                        {/* Tabs */}
                        <div className="flex items-center gap-2 mb-4">
                            <button
                                onClick={() => setActiveTab('pdf')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'pdf' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                Input Preview
                            </button>
                            <button
                                onClick={() => setActiveTab('json')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'json' ? 'bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                JSON Output
                            </button>
                        </div>

                        {/* Window */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="relative rounded-xl border border-card-border bg-card-bg/50 backdrop-blur-sm p-6 shadow-2xl"
                        >
                            {/* Window Controls */}
                            <div className="flex items-center justify-between border-b border-card-border pb-4 mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-3 w-3 rounded-full bg-red-500" />
                                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                                    <div className="h-3 w-3 rounded-full bg-green-500" />
                                </div>
                                <div className="text-xs text-muted-foreground font-mono">invoice_2024_001.pdf</div>
                            </div>

                            {/* Content */}
                            <div className="p-6 overflow-x-auto">
                                <AnimatePresence mode="wait">
                                    {activeTab === 'json' ? (
                                        <motion.pre
                                            key="json"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="font-mono text-sm leading-relaxed"
                                        >
                                            <code className="text-muted-foreground">
                                                {codeSnippet.split('\n').map((line, i) => (
                                                    <div key={i} className="table-row">
                                                        <span className="table-cell text-muted-foreground/40 select-none pr-4 text-right w-8">{i + 1}</span>
                                                        <span className="table-cell">{line}</span>
                                                    </div>
                                                ))}
                                            </code>
                                        </motion.pre>
                                    ) : (
                                        <motion.div
                                            key="pdf"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            className="flex items-center justify-center h-[300px] border-2 border-dashed border-card-border rounded-lg bg-background"
                                        >
                                            <div className="text-center">
                                                <FileText className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
                                                <p className="text-muted-foreground/60">Document Preview</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </div>

                </div>
            </div>
        </section>
    );
}
