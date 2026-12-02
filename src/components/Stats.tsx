'use client';

import { motion } from 'framer-motion';

const stats = [
    {
        value: "Read-only",
        label: "Gmail access, by design",
        description: "FinSight requests only the gmail.readonly scope — it can never send or delete your mail."
    },
    {
        value: "Made for India",
        label: "Indian banks & UPI alerts",
        description: "Extraction patterns tuned for HDFC, SBI, ICICI, Axis and UPI/card alert emails."
    },
    {
        value: "Your data",
        label: "Stored in your workspace only",
        description: "Transactions and documents are tied to your account — no shared pools, no resale."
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
