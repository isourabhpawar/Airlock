'use client';

import { motion } from 'framer-motion';
import { Rocket, Briefcase, Bot, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

const products = [
    {
        title: "Airlock GO!",
        subtitle: "For Individuals & Small Teams",
        description: "Turn scattered files into structured data. Perfect for organizing personal taxes, receipts, medical records, or freelance work instantly.",
        idealFor: "Personal usage, Freelancers, and Solopreneurs.",
        icon: Rocket,
        color: "emerald",
        cta: "Start Free Trial",
        link: "/demo",
        features: ["Instant Organization", "Private & Secure", "No setup required"]
    },
    {
        title: "Airlock PRO",
        subtitle: "Tailored IDP built around your business",
        description: "Designed for companies with complex document formats, high volumes, approval rules, and custom integrations with different business software.",
        idealFor: "Full control, customization, and enterprise-level data security.",
        icon: Briefcase,
        color: "violet",
        cta: "Contact Sales",
        link: "#contact",
        features: ["Complex formats", "Custom integrations", "Approval rules"]
    },
    {
        title: "AGENTS.LAB",
        subtitle: "Designed to support your key business teams",
        description: "A growing library of domain-specific AI Agents designed to support Sales, HR, Procurement, and Operations. We build agents tailored to your process.",
        idealFor: "Specialized tasks with no human involvement.",
        icon: Bot,
        color: "blue",
        cta: "Explore Agents",
        link: "#agents",
        features: ["Domain-specific Agents", "Task library", "Tailored automation"]
    }
];

export function ProductTrio() {
    return (
        <section className="py-24 bg-slate-950 relative">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid md:grid-cols-3 gap-8">
                    {products.map((product, index) => (
                        <motion.div
                            key={product.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`relative flex flex-col p-8 rounded-3xl bg-slate-900/50 border border-${product.color}-500/20 hover:border-${product.color}-500/40 transition-all duration-300 group`}
                        >
                            <div className={`h-12 w-12 rounded-xl bg-${product.color}-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                <product.icon className={`h-6 w-6 text-${product.color}-400`} />
                            </div>

                            <h3 className="text-2xl font-bold text-white mb-2">{product.title}</h3>
                            <p className={`text-sm font-medium text-${product.color}-400 mb-4`}>{product.subtitle}</p>

                            <p className="text-slate-400 text-sm leading-relaxed mb-4 flex-grow">
                                {product.description}
                            </p>

                            <p className="text-xs text-slate-500 mb-8 italic">
                                {product.idealFor}
                            </p>

                            <ul className="space-y-3 mb-8">
                                {product.features.map((feature) => (
                                    <li key={feature} className="flex items-center gap-2 text-xs text-slate-300">
                                        <Check className={`h-3 w-3 text-${product.color}-500`} />
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <Link href={product.link} className="mt-auto">
                                <Button
                                    variant={index === 0 ? 'primary' : 'outline'}
                                    className="w-full justify-between group-hover:bg-slate-800"
                                    glow={index === 0}
                                >
                                    {product.cta}
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
