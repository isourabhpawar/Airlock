'use client';

import { motion } from 'framer-motion';

const stats = [
    {
        value: "50-70%",
        label: "Cost savings in back-office operations",
        description: "Drastically reduce manual data entry costs."
    },
    {
        value: "80%",
        label: "Of enterprise data is unstructured",
        description: "Locked in emails, PDFs, contracts, and scanned documents."
    },
    {
        value: "3x",
        label: "Increase in employee productivity",
        description: "When repetitive document work is automated."
    }
];

export function Stats() {
    return (
        <section className="py-24 bg-slate-900 border-y border-white/5">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid md:grid-cols-3 gap-12 text-center">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex flex-col items-center"
                        >
                            <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-emerald-600 mb-4">
                                {stat.value}
                            </span>
                            <h3 className="text-lg font-semibold text-white mb-2">{stat.label}</h3>
                            <p className="text-slate-400 text-sm max-w-xs">{stat.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
