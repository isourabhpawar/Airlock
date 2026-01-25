'use client';

import { Container, Shield, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
    {
        title: "Enterprise-Grade Security",
        description: "We adhere to the highest security standards to ensure your data is protected at all times.",
        icon: Shield,
        color: "text-blue-500 dark:text-blue-400",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20"
    },
    {
        title: "Data Integrity",
        description: "Our systems are designed to maintain the accuracy and consistency of your data throughout its lifecycle.",
        icon: Container,
        color: "text-emerald-500 dark:text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20"
    },
    {
        title: "Compliance Ready",
        description: "Built to help you meet GDPR, HIPAA, and other regulatory requirements with ease.",
        icon: WifiOff,
        color: "text-violet-500 dark:text-violet-400",
        bg: "bg-violet-500/10",
        border: "border-violet-500/20"
    }
];

export function Security() {
    return (
        <section id="security" className="py-24 relative">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <div className="inline-flex items-center justify-center p-3 rounded-full bg-muted mb-6 ring-1 ring-card-border">
                        <Shield className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-4">
                        We prioritize the security and integrity of your data
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Enterprise-grade security by default. Compliant, secure, and completely under your control.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -5 }}
                            className={`relative p-8 rounded-2xl bg-card-bg/50 border ${feature.border} backdrop-blur-sm hover:bg-card-bg transition-all duration-300 group`}
                        >
                            <div className={`inline-flex p-3 rounded-lg ${feature.bg} mb-6 group-hover:scale-110 transition-transform`}>
                                <feature.icon className={`h-6 w-6 ${feature.color}`} />
                            </div>
                            <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
