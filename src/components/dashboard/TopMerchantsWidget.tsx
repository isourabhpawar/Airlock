import { motion } from 'framer-motion';
import { Store, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Transaction {
    merchant: string;
    amount: number;
}

interface TopMerchantsWidgetProps {
    transactions: Transaction[];
    currency?: string;
}

export default function TopMerchantsWidget({ transactions, currency = 'INR' }: TopMerchantsWidgetProps) {
    const merchantTotals: Record<string, number> = {};

    transactions.filter(t => t.amount < 0).forEach(t => {
        // Normalize merchant name (simple version)
        const name = t.merchant.trim();
        merchantTotals[name] = (merchantTotals[name] || 0) + Math.abs(t.amount);
    });

    const topMerchants = Object.entries(merchantTotals)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, value]) => ({ name, value }));

    const maxVal = topMerchants[0]?.value || 1;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 rounded-2xl bg-card-bg border border-card-border h-[400px] flex flex-col"
        >
            <h3 className="text-sm font-medium text-muted-foreground mb-6 flex items-center gap-2">
                <Store className="h-4 w-4 text-emerald-500" />
                Top Merchants
            </h3>

            <div className="space-y-4 flex-1 overflow-y-auto">
                {topMerchants.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-sm">
                        No spending data available.
                    </div>
                ) : (
                    topMerchants.map((merchant, index) => (
                        <div key={merchant.name} className="space-y-1">
                            <div className="flex justify-between text-sm">
                                <span className="font-medium text-foreground truncate max-w-[180px]" title={merchant.name}>
                                    {merchant.name}
                                </span>
                                <span className="font-mono text-muted-foreground">
                                    {currency === 'INR' ? '₹' : currency}
                                    {merchant.value.toFixed(0)}
                                </span>
                            </div>
                            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(merchant.value / maxVal) * 100}%` }}
                                    transition={{ duration: 1, delay: 0.5 + (index * 0.1) }}
                                    className={cn(
                                        "h-full rounded-full",
                                        index === 0 ? "bg-emerald-500" :
                                            index === 1 ? "bg-emerald-500/80" :
                                                index === 2 ? "bg-emerald-500/60" :
                                                    "bg-emerald-500/40"
                                    )}
                                />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </motion.div>
    );
}
