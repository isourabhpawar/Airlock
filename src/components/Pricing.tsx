'use client';

import { Button } from '@/components/ui/Button';
import { Check } from 'lucide-react';
import Link from 'next/link';

export function Pricing() {
    return (
        <section id="pricing" className="py-24 relative">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-4">
                        Simple Pricing. No Hidden Fees.
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Start free on your own inbox. Upgrade when you want your full history.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    <div className="relative p-8 rounded-3xl bg-card-bg border border-card-border hover:border-foreground/20 transition-colors">
                        <h3 className="text-lg font-semibold text-foreground mb-2">Free</h3>
                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-bold text-foreground">₹0</span>
                            <span className="text-muted-foreground">/ forever</span>
                        </div>
                        <p className="text-muted-foreground mb-8">Try FinSight on your own Gmail and see your spending clearly.</p>
                        <Link href="/login"><Button variant="outline" className="w-full mb-8">Connect Gmail</Button></Link>
                        <ul className="space-y-3">
                            {['1 Gmail account', 'Bank, UPI & card alert parsing', 'Spending dashboard & categories', 'Top merchants', 'Read-only access — always'].map((item) => (
                                <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Check className="h-4 w-4 text-emerald-500" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative p-8 rounded-3xl bg-card-bg border border-emerald-500/30 ring-1 ring-emerald-500/20 shadow-2xl shadow-emerald-500/5">
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 text-xs font-bold text-white uppercase tracking-wide">
                            Most Popular
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">FinSight Pro</h3>
                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-bold text-foreground">₹299</span>
                            <span className="text-muted-foreground">/ month</span>
                        </div>
                        <p className="text-muted-foreground mb-8">For people who want the full picture, not just this month.</p>
                        <Link href="/signup"><Button variant="primary" glow className="w-full mb-8">Start with Pro</Button></Link>
                        <ul className="space-y-3">
                            {[
                                'Everything in Free',
                                'Full-history sync, not just recent alerts',
                                'Month-on-month trends & comparisons',
                                'Custom categories & merchant rules',
                                'Priority support from the maker, in India'
                            ].map((item) => (
                                <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Check className="h-4 w-4 text-emerald-500" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
