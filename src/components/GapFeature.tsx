'use client';

import { AlertTriangle, Check, MousePointerClick } from 'lucide-react';
import { motion } from 'framer-motion';

export function GapFeature() {
    return (
        <section id="features" className="py-24 bg-slate-950 relative overflow-hidden">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    {/* Text Content */}
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-6">
                            AI Speed. <span className="text-violet-500">Human Precision.</span>
                        </h2>
                        <p className="text-lg text-slate-400 mb-8">
                            Our AI is 99% accurate. For the 1%, our 'Review Station' lets your team verify low-confidence fields in seconds. Click on the PDF, fill the field. Done.
                        </p>

                        <ul className="space-y-4">
                            {[
                                'Auto-flag low confidence fields',
                                'One-click verification interface',
                                'Continuous learning from corrections'
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-slate-300">
                                    <div className="flex-none rounded-full bg-violet-500/10 p-1">
                                        <Check className="h-4 w-4 text-violet-500" />
                                    </div>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Graphic / Mock UI */}
                    <div className="relative">
                        <div className="absolute -inset-4 bg-violet-500/20 rounded-xl blur-2xl opacity-20" />

                        <motion.div
                            whileHover={{ y: -5 }}
                            className="relative rounded-xl border border-white/10 bg-slate-900/50 backdrop-blur-sm p-6 shadow-2xl"
                        >
                            {/* Mock Header */}
                            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-3 w-3 rounded-full bg-red-500" />
                                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                                    <div className="h-3 w-3 rounded-full bg-green-500" />
                                </div>
                                <div className="text-xs text-slate-500 font-mono">invoice_2024_001.pdf</div>
                            </div>

                            {/* Mock Content */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-white/5">
                                    <span className="text-sm text-slate-400">Vendor Name</span>
                                    <span className="text-sm text-white font-medium">Acme Corp</span>
                                </div>

                                <div className="relative flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                                    <div className="flex flex-col">
                                        <span className="text-sm text-slate-400">Total Amount</span>
                                        <span className="text-sm text-white font-medium">$1,240.50</span>
                                    </div>

                                    {/* Warning Tag */}
                                    <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-yellow-500/20 border border-yellow-500/30">
                                        <AlertTriangle className="h-3 w-3 text-yellow-500" />
                                        <span className="text-xs font-medium text-yellow-500">Confidence: 78%</span>
                                    </div>

                                    {/* Cursor Hint */}
                                    <div className="absolute -right-2 -bottom-2">
                                        <MousePointerClick className="h-6 w-6 text-white drop-shadow-lg fill-black" />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-white/5">
                                    <span className="text-sm text-slate-400">Date</span>
                                    <span className="text-sm text-white font-medium">Nov 24, 2025</span>
                                </div>
                            </div>

                            {/* Action Bar */}
                            <div className="mt-6 flex justify-end gap-2">
                                <div className="h-8 w-20 rounded bg-slate-800" />
                                <div className="h-8 w-20 rounded bg-emerald-500" />
                            </div>
                        </motion.div>
                    </div>

                </div>
            </div>
        </section>
    );
}
