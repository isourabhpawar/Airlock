'use client';

import { motion } from 'framer-motion';
import { Mail, ArrowRight, FileText, Database, Check } from 'lucide-react';

export function EmailParsing() {
    return (
        <section className="py-24 bg-background relative overflow-hidden">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    {/* Left: Content */}
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-500 dark:text-violet-400 mb-6">
                            <Mail className="h-4 w-4" />
                            <span>New: Email Ingestion</span>
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-6">
                            Stop Manually Saving Attachments. <br />
                            <span className="text-violet-500">Just Forward to Airlock.</span>
                        </h2>
                        <p className="text-lg text-muted-foreground mb-8">
                            Create a dedicated `@airlock.ai` email address for your vendors. We automatically strip attachments, parse them, and push the data to your ERP.
                        </p>

                        <ul className="space-y-4 mb-8">
                            {[
                                'Auto-detects Invoices, POs, and Contracts',
                                'Filters out signature images and spam',
                                'Links original email thread to extracted data'
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-muted-foreground">
                                    <div className="flex-none rounded-full bg-violet-500/10 p-1">
                                        <Check className="h-4 w-4 text-violet-500" />
                                    </div>
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <div className="p-4 rounded-lg bg-background border border-card-border font-mono text-sm text-muted-foreground flex items-center justify-between">
                            <span>invoices-acme-corp@airlock.ai</span>
                            <button className="text-violet-500 hover:text-violet-600 text-xs font-bold uppercase tracking-wide">Copy</button>
                        </div>
                    </div>

                    {/* Right: Visual Workflow */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-violet-500/5 blur-3xl rounded-full" />

                        <div className="relative grid grid-cols-1 gap-4">
                            {/* Step 1: Email */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="flex items-center gap-4 p-4 rounded-xl bg-card-bg/50 border border-card-border backdrop-blur-sm"
                            >
                                <div className="h-12 w-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                    <Mail className="h-6 w-6 text-blue-500 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h4 className="text-foreground font-medium">Vendor Email</h4>
                                    <p className="text-xs text-muted-foreground">Subject: Invoice #1234 (Attachment)</p>
                                </div>
                                <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground/40" />
                            </motion.div>

                            {/* Step 2: Processing */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                                className="ml-8 flex items-center gap-4 p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm"
                            >
                                <div className="h-12 w-12 rounded-lg bg-violet-500/20 flex items-center justify-center">
                                    <FileText className="h-6 w-6 text-violet-500 dark:text-violet-400" />
                                </div>
                                <div>
                                    <h4 className="text-foreground font-medium">Airlock Engine</h4>
                                    <p className="text-xs text-muted-foreground">Extracting data & validating...</p>
                                </div>
                                <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground/40" />
                            </motion.div>

                            {/* Step 3: ERP */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                                className="ml-16 flex items-center gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm"
                            >
                                <div className="h-12 w-12 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                    <Database className="h-6 w-6 text-emerald-500 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <h4 className="text-foreground font-medium">SAP / NetSuite</h4>
                                    <p className="text-xs text-muted-foreground">Record created successfully</p>
                                </div>
                                <div className="ml-auto h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center">
                                    <Check className="h-3 w-3 text-white" />
                                </div>
                            </motion.div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
