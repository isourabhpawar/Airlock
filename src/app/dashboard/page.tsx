'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Loader2, Wallet, IndianRupee, ArrowDownCircle, ArrowUpCircle, Store } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';

type Tx = {
  _id?: string;
  date: string; // YYYY-MM-DD
  merchant: string;
  amount: number; // negative = expense, positive = income/credit
  category: string;
};

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

function StatCard({ label, value, sub, icon: Icon }: { label: string; value: string; sub: string; icon: any }) {
  return (
    <div className="p-6 rounded-2xl bg-card-bg border border-card-border hover:border-foreground/10 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <h3 className="text-3xl font-bold text-foreground">{value}</h3>
      <p className="text-xs text-muted-foreground mt-1">{sub}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/finsight/sync');
        if (!r.ok) throw new Error('finsight');
        const v: any = await r.json();
        setTxs(Array.isArray(v) ? v : Array.isArray(v?.transactions) ? v.transactions : []);
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    // Anchor to the most recent month that actually has data — synced data may lag today.
    const latestDate = txs.reduce((m, t) => (t.date && t.date > m ? t.date : m), '');
    const monthKey = latestDate ? latestDate.slice(0, 7) : '';
    const monthLabel = latestDate
      ? new Date(latestDate + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
      : 'This Month';
    const thisMonth = monthKey ? txs.filter((t) => t.date?.startsWith(monthKey)) : [];
    const spent = thisMonth.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
    const income = thisMonth.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const cats = new Map<string, number>();
    for (const t of thisMonth) if (t.amount < 0) cats.set(t.category || 'Other', (cats.get(t.category || 'Other') || 0) + Math.abs(t.amount));
    const topCategory = [...cats.entries()].sort((a, b) => b[1] - a[1])[0];
    return { spent, income, count: txs.length, monthLabel, topCategory: topCategory ? `${topCategory[0]} · ${inr(topCategory[1])}` : '—' };
  }, [txs]);

  const spendByCategory = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of txs) if (t.amount < 0) m.set(t.category || 'Other', (m.get(t.category || 'Other') || 0) + Math.abs(t.amount));
    return [...m.entries()].map(([category, spend]) => ({ category, spend })).sort((a, b) => b.spend - a.spend).slice(0, 6);
  }, [txs]);

  const topMerchants = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of txs) if (t.amount < 0) m.set(t.merchant || 'Unknown', (m.get(t.merchant || 'Unknown') || 0) + Math.abs(t.amount));
    return [...m.entries()].map(([merchant, spend]) => ({ merchant, spend })).sort((a, b) => b.spend - a.spend).slice(0, 5);
  }, [txs]);

  const last14 = useMemo(() => {
    const days: { day: string; spend: number }[] = [];
    const anchor = txs.reduce((m, t) => (t.date && t.date > m ? t.date : m), '');
    const base = anchor ? new Date(anchor + 'T00:00:00') : new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const spend = txs.filter((t) => t.date === key && t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
      days.push({ day: key.slice(5), spend });
    }
    return days;
  }, [txs]);

  const recent = useMemo(() => [...txs].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 8), [txs]);

  if (loading) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground py-24 justify-center">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading your FinSight data…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Overview</h1>
        <p className="text-muted-foreground">Your money this month — live from your synced bank, UPI and card alerts.</p>
        {failed && <p className="text-sm text-yellow-400 mt-2">Couldn’t load FinSight. Check MongoDB / sign-in, then refresh.</p>}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={`Spent · ${stats.monthLabel}`} value={inr(stats.spent)} sub="Most recent month with data" icon={ArrowUpCircle} />
        <StatCard label={`Income · ${stats.monthLabel}`} value={inr(stats.income)} sub="Credits detected in alerts" icon={ArrowDownCircle} />
        <StatCard label="Transactions Tracked" value={String(stats.count)} sub="Synced by FinSight" icon={IndianRupee} />
        <StatCard label="Top Category" value={stats.topCategory.split(' · ')[0]} sub={stats.topCategory.includes('·') ? stats.topCategory.split(' · ')[1] + ' in ' + stats.monthLabel : 'No data yet'} icon={Store} />
      </div>

      {txs.length === 0 ? (
        <div className="rounded-2xl bg-card-bg border border-card-border p-8 text-center space-y-3">
          <h2 className="text-lg font-semibold text-foreground">No transactions yet — sync your inbox</h2>
          <p className="text-sm text-muted-foreground">Open FinSight and sync. Your bank, UPI and card alert emails become this dashboard.</p>
          <Link href="/dashboard/finsight" className="inline-block text-sm text-emerald-500 hover:text-emerald-400">Open FinSight →</Link>
        </div>
      ) : (
        <>
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-card-bg border border-card-border p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">Spending by category</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={spendByCategory} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis type="number" tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`} fontSize={12} />
                  <YAxis type="category" dataKey="category" fontSize={12} width={90} />
                  <Tooltip formatter={(v: any) => inr(Number(v))} />
                  <Bar dataKey="spend" fill="#10b981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-2xl bg-card-bg border border-card-border p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">Spending — last 14 days</h2>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={last14}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="day" fontSize={12} />
                  <YAxis tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`} fontSize={12} />
                  <Tooltip formatter={(v: any) => inr(Number(v))} />
                  <Area type="monotone" dataKey="spend" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid lg:grid-cols-5 gap-4">
            <div className="lg:col-span-3 rounded-2xl bg-card-bg border border-card-border overflow-hidden">
              <div className="p-6 border-b border-card-border flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
                <Link href="/dashboard/finsight" className="text-sm text-emerald-500 hover:text-emerald-400 flex items-center">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-background text-muted-foreground font-medium">
                    <tr>
                      <th className="px-6 py-4">Merchant</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {recent.map((t, i) => (
                      <tr key={t._id || i} className="hover:bg-foreground/5 transition-colors">
                        <td className="px-6 py-4 font-medium text-foreground">{t.merchant}</td>
                        <td className="px-6 py-4 text-muted-foreground">{t.category}</td>
                        <td className="px-6 py-4 text-muted-foreground/60">{t.date}</td>
                        <td className={`px-6 py-4 text-right font-medium ${t.amount < 0 ? 'text-foreground' : 'text-emerald-400'}`}>{t.amount < 0 ? '−' : '+'}{inr(Math.abs(t.amount))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-2 rounded-2xl bg-card-bg border border-card-border p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2"><Wallet className="h-5 w-5 text-emerald-500" /> Top Merchants</h2>
              <ul className="space-y-4">
                {topMerchants.map((m) => (
                  <li key={m.merchant} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground truncate mr-3">{m.merchant}</span>
                    <span className="text-sm text-muted-foreground">{inr(m.spend)}</span>
                  </li>
                ))}
                {topMerchants.length === 0 && <li className="text-sm text-muted-foreground">No expenses yet.</li>}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
