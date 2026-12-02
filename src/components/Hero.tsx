'use client';

import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import Link from 'next/link';

export function Hero() {
    return (
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32">
            {/* Background Gradients */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
                <div className="absolute top-20 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl opacity-30 animate-pulse" />
                <div className="absolute top-40 right-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl opacity-30 animate-pulse delay-1000" />
            </div>

            <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
                <div className="flex flex-col items-center text-center">

                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-500 dark:text-emerald-400 mb-8"
                    >
                        <Shield className="h-4 w-4" />
                        <span>Read-only Gmail access · Made for Indian banks & UPI</span>
                    </motion.div>

                    {/* Headline */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="max-w-5xl text-4xl font-bold tracking-tight text-foreground sm:text-6xl mb-6 leading-tight"
                    >
                        Every rupee you spend <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-emerald-700 dark:from-emerald-400 dark:to-emerald-600">
                            is already in your inbox.
                        </span>
                    </motion.h1>

                    {/* Subheadline */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="max-w-2xl text-lg leading-8 text-muted-foreground mb-10"
                    >
                        FinSight turns your bank, UPI and card alert emails into a clean, searchable money dashboard — automatically categorised, no manual entry, no sharing your bank login.
                    </motion.p>

                    {/* CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="flex flex-col sm:flex-row items-center gap-4"
                    >
                        <Link href="/login">
                            <Button variant="primary" size="lg" glow>
                                Connect Gmail — Read-Only
                            </Button>
                        </Link>
                        <Link href="/#how">
                            <Button variant="outline" size="lg">
                                See How It Works
                            </Button>
                        </Link>
                    </motion.div>

                    {/* Social Proof */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                        className="mt-16 pt-8 border-t border-card-border w-full max-w-4xl"
                    >
                        <p className="text-sm font-medium text-muted-foreground/60 mb-6">Built for Indian bank, UPI and invoice emails — try it on your own inbox, no card required</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-70">
                            {['HDFC · SBI · ICICI · Axis', 'UPI & Card Alerts', 'Invoices & Receipts', 'Gmail → Dashboard'].map((name) => (
                                <div key={name} className="flex items-center justify-center text-sm font-semibold text-muted-foreground text-center">
                                    {name}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
