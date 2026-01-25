'use client';

import { Button } from '@/components/ui/Button';
import { Check } from 'lucide-react';

export function Pricing() {
    return (
        <section id="pricing" className="py-24 relative">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-4">
                        Simple Pricing. No Hidden Fees.
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Start small and scale up. Or go full enterprise with air-gapped security.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* SaaS Cloud */}
                    <div className="relative p-8 rounded-3xl bg-card-bg border border-card-border hover:border-foreground/20 transition-colors">
                        <h3 className="text-lg font-semibold text-foreground mb-2">SaaS Cloud</h3>
                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-bold text-foreground">$0.05</span>
                            <span className="text-muted-foreground">/ page</span>
                        </div>
                        <p className="text-muted-foreground mb-8">Perfect for startups and small teams processing standard documents.</p>

                        <Button variant="outline" className="w-full mb-8">Get Started</Button>

                        <ul className="space-y-3">
                            {['Standard Processing Speed', '99.5% Uptime SLA', 'Email Support', 'API Access', 'Retention: 30 Days'].map((item) => (
                                <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <Check className="h-4 w-4 text-emerald-500" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Enterprise */}
                    <div className="relative p-8 rounded-3xl bg-card-bg border border-emerald-500/30 ring-1 ring-emerald-500/20 shadow-2xl shadow-emerald-500/5">
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 text-xs font-bold text-white uppercase tracking-wide">
                            Most Popular
                        </div>

                        <h3 className="text-lg font-semibold text-foreground mb-2">Airlock Enterprise</h3>
                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-bold text-foreground">Custom</span>
                        </div>
                        <p className="text-muted-foreground mb-8">For organizations requiring air-gapped deployment and custom models.</p>

                        <Button variant="primary" glow className="w-full mb-8">Contact Sales</Button>

                        <ul className="space-y-3">
                            {[
                                'Air-gapped On-Premise Deployment',
                                'Custom Model Fine-tuning',
                                'Dedicated Support Engineer',
                                'Unlimited Retention',
                                'SSO & Audit Logs',
                                'Zero-Data Retention Policy'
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
