'use client';

import { motion } from 'framer-motion';
import { Layers, Puzzle, Settings, ArrowUpRight } from 'lucide-react';

const layers = [
    {
        title: "Foundational Tasks",
        description: "At the core of every Airlock Agent is a set of universal capabilities — like extraction, validation, search, response, and data collection. These are the atomic actions that power intelligent automation.",
        icon: Layers,
        color: "emerald"
    },
    {
        title: "Specialized AI Assistants",
        description: "Pre-configured agents designed for specific business functions — such as onboarding, order processing, or order analysis. These out-of-the-box AI Agents accelerate deployment and deliver immediate value.",
        icon: Puzzle,
        color: "emerald"
    },
    {
        title: "Custom AI Agents",
        description: "For complex needs, Airlock enables full customization by combining foundational tasks into advanced workflows. Tailored to your processes, these AI Agents integrate deeply into systems like ERP, CRM, and vertical software stacks.",
        icon: Settings,
        color: "violet"
    }
];

export function Architecture() {
    return (
        <section className="py-24 bg-background relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] dark:invert opacity-20" />

            <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-4">
                        The Future of Intelligent Document Processing <br />
                        <span className="text-emerald-500">Available Today</span>
                    </h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Modular framework of AI Agents — task-focused agents that automate specific functions in document-heavy business processes.
                    </p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {layers.map((layer, index) => (
                        <motion.div
                            key={layer.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.2 }}
                            className="relative group"
                        >
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-violet-500 rounded-2xl opacity-0 group-hover:opacity-20 transition duration-500 blur" />
                            <div className="relative h-full p-8 rounded-2xl bg-card-bg border border-card-border hover:border-foreground/20 transition-colors">
                                <div className={`h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6`}>
                                    <layer.icon className={`h-6 w-6 text-emerald-500`} />
                                </div>

                                <h3 className="text-xl font-bold text-foreground mb-4">{layer.title}</h3>
                                <p className="text-muted-foreground leading-relaxed mb-6">
                                    {layer.description}
                                </p>

                                <div className="flex items-center text-sm font-medium text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                    Learn more <ArrowUpRight className="h-4 w-4 ml-1" />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
