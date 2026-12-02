'use client';

import { motion } from 'framer-motion';
import { MailCheck, ScanSearch, PieChart, Tags, Store, ListFilter, PenLine } from 'lucide-react';

const steps = [
  {
    icon: MailCheck,
    title: '1. Connect Gmail — read-only',
    text: 'Sign in with Google. FinSight asks only for the gmail.readonly scope: it can read alerts, never send, delete or change your mail.',
  },
  {
    icon: ScanSearch,
    title: '2. We parse your money emails',
    text: 'Bank, UPI and card alert emails from HDFC, SBI, ICICI, Axis and more are turned into clean transactions — amount, merchant, date, category.',
  },
  {
    icon: PieChart,
    title: '3. See where it actually goes',
    text: 'A live dashboard of spending by category, top merchants and daily trends — built from your real inbox, not manual entry.',
  },
];

const features = [
  { icon: Tags, title: 'Auto-categorisation', text: 'Food, transport, travel, shopping, subscriptions — sorted for you, fixable in one click.' },
  { icon: Store, title: 'Top merchants', text: 'Know exactly which apps and stores take most of your money, month after month.' },
  { icon: ListFilter, title: 'Searchable blotter', text: 'Every transaction in one table — search, filter by category, open the original email context.' },
  { icon: PenLine, title: 'Manual entries too', text: 'Cash spend? Add it yourself and it sits alongside your synced transactions.' },
];

export function FinSightHow() {
  return (
    <section id="how" className="py-24 relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl mb-4">Your inbox already tracks your money. FinSight reads it.</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">No bank login sharing. No manual expense diary. Just the alert emails your bank already sends you, organised.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {steps.map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="p-8 rounded-3xl bg-card-bg border border-card-border">
              <s.icon className="h-8 w-8 text-emerald-500 mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-6">{s.text}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="p-6 rounded-2xl bg-card-bg border border-card-border">
              <f.icon className="h-6 w-6 text-emerald-500 mb-3" />
              <h3 className="text-base font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-6">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
