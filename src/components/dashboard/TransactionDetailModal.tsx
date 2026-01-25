'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  CreditCard,
  Tag,
  Mail,
  FileText,
  DollarSign,
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Transaction {
  _id?: string;
  emailId: string;
  date: string;
  merchant: string;
  category: string;
  amount: number;
  currency?: string;
  source: string;
  status: string;
  metadata?: {
    subject?: string;
    snippet?: string;
  };
}

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  'INR': '₹',
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
};

export default function TransactionDetailModal({
  transaction,
  isOpen,
  onClose
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  const formatAmount = (amount: number, currency?: string) => {
    const curr = currency || 'INR';
    const symbol = CURRENCY_SYMBOLS[curr] || curr + ' ';
    return `${amount > 0 ? '+' : ''}${symbol}${Math.abs(amount).toFixed(2)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-card-bg border border-card-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-card-border">
                <div>
                  <h2 className="text-xl font-bold text-foreground">Transaction Details</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    ID: {transaction._id || transaction.emailId.substring(0, 12)}...
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-foreground/5 transition-colors text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                {/* Amount - Highlighted */}
                <div className="p-6 rounded-xl bg-gradient-to-br from-emerald-500/10 to-violet-500/10 border border-emerald-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Transaction Amount</p>
                      <p className={cn(
                        "text-4xl font-bold",
                        transaction.amount > 0 ? "text-emerald-500" : "text-foreground"
                      )}>
                        {formatAmount(transaction.amount, transaction.currency)}
                      </p>
                    </div>
                    <div className={cn(
                      "p-4 rounded-xl",
                      transaction.amount > 0 ? "bg-emerald-500/20" : "bg-red-500/20"
                    )}>
                      <DollarSign className={cn(
                        "h-8 w-8",
                        transaction.amount > 0 ? "text-emerald-500" : "text-red-500"
                      )} />
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date */}
                  <div className="p-4 rounded-xl bg-background border border-card-border">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Date</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{transaction.date}</p>
                  </div>

                  {/* Merchant */}
                  <div className="p-4 rounded-xl bg-background border border-card-border">
                    <div className="flex items-center gap-3 mb-2">
                      <MapPin className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Merchant</span>
                    </div>
                    <p className="text-sm font-medium text-foreground truncate">{transaction.merchant}</p>
                  </div>

                  {/* Category */}
                  <div className="p-4 rounded-xl bg-background border border-card-border">
                    <div className="flex items-center gap-3 mb-2">
                      <Tag className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Category</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{transaction.category}</p>
                  </div>

                  {/* Source */}
                  <div className="p-4 rounded-xl bg-background border border-card-border">
                    <div className="flex items-center gap-3 mb-2">
                      <Mail className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Source</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{transaction.source}</p>
                  </div>

                  {/* Status */}
                  <div className="p-4 rounded-xl bg-background border border-card-border">
                    <div className="flex items-center gap-3 mb-2">
                      <CreditCard className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Status</span>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      {transaction.status}
                    </span>
                  </div>

                  {/* Currency */}
                  <div className="p-4 rounded-xl bg-background border border-card-border">
                    <div className="flex items-center gap-3 mb-2">
                      <DollarSign className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">Currency</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{transaction.currency || 'INR'}</p>
                  </div>
                </div>

                {/* Email Details */}
                {transaction.metadata && (
                  <div className="space-y-4">
                    {/* Subject */}
                    {transaction.metadata.subject && (
                      <div className="p-4 rounded-xl bg-background border border-card-border">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs text-muted-foreground uppercase tracking-wide">Email Subject</span>
                        </div>
                        <p className="text-sm text-foreground/80">{transaction.metadata.subject}</p>
                      </div>
                    )}

                    {/* Snippet */}
                    {transaction.metadata.snippet && (
                      <div className="p-4 rounded-xl bg-background border border-card-border">
                        <div className="flex items-center gap-3 mb-2">
                          <Mail className="h-4 w-4 text-emerald-500" />
                          <span className="text-xs text-muted-foreground uppercase tracking-wide">Email Preview</span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {transaction.metadata.snippet}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-card-border bg-background/50">
                <button
                  onClick={onClose}
                  className="w-full px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
