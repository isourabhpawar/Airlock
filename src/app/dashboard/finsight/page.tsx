'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  RefreshCw,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CreditCard,
  ShoppingBag,
  Utensils,
  Plane,
  FileText,
  Mail,
  TrendingDown,
  X,
  CalendarDays,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  Download,
  ChevronRight,
  ChevronLeft,
  Plus,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { signIn, useSession } from 'next-auth/react';
import { useToast } from '@/components/ui/Toast';
import TransactionDetailModal from '@/components/dashboard/TransactionDetailModal';
import ManualTransactionModal from '@/components/dashboard/ManualTransactionModal';
import TopMerchantsWidget from '@/components/dashboard/TopMerchantsWidget';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area
} from 'recharts';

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

// Currency symbols
const CURRENCY_SYMBOLS: Record<string, string> = {
  'INR': '₹',
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
};

const ITEMS_PER_PAGE = 50;

const CATEGORY_LIST = [
  'Food & Drink',
  'Transport',
  'Travel',
  'Shopping',
  'Subscription',
  'Payment',
  'Uncategorized'
];

export default function FinSightPage() {
  const { data: session, status } = useSession();
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ expenses: 0, income: 0, count: 0, primaryCurrency: 'INR' });

  // Set default date range to last 1 month
  const getDefaultDateRange = () => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 1);
    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    };
  };

  const defaultDates = getDefaultDateRange();
  const [startDate, setStartDate] = useState(defaultDates.start);
  const [endDate, setEndDate] = useState(defaultDates.end);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]); // Empty = All

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Transaction detail modal
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);

  // Sorting state
  const [sortConfig, setSortConfig] = useState<{ key: keyof Transaction | 'amount', direction: 'asc' | 'desc' }>({
    key: 'date',
    direction: 'desc'
  });

  const [categoryData, setCategoryData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; expenses: number; income: number }[]>([]);
  const [dailyData, setDailyData] = useState<{ date: string; amount: number }[]>([]);

  useEffect(() => {
    // 1. Process Category Data
    const categoryTotals: Record<string, number> = {};
    transactions.filter(t => t.amount < 0).forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Math.abs(t.amount);
    });

    const categoryColors: Record<string, string> = {
      'Food & Drink': '#10b981', // Emerald
      'Transport': '#3b82f6',    // Blue
      'Travel': '#8b5cf6',       // Violet
      'Shopping': '#f59e0b',     // Amber
      'Subscription': '#ef4444', // Red
      'Payment': '#06b6d4',      // Cyan
      'Uncategorized': '#64748b' // Slate
    };

    const formattedCategoryData = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
      color: categoryColors[name] || categoryColors['Uncategorized']
    })).sort((a, b) => b.value - a.value);

    setCategoryData(formattedCategoryData);

    // 2. Process Monthly Data
    const monthlyMap: Record<string, { expenses: number; income: number }> = {};
    transactions.forEach(t => {
      const month = t.date.substring(0, 7); // YYYY-MM
      if (!monthlyMap[month]) {
        monthlyMap[month] = { expenses: 0, income: 0 };
      }
      if (t.amount < 0) {
        monthlyMap[month].expenses += Math.abs(t.amount);
      } else {
        monthlyMap[month].income += t.amount;
      }
    });

    const formattedMonthlyData = Object.entries(monthlyMap).map(([month, data]) => ({
      month,
      ...data
    })).sort((a, b) => a.month.localeCompare(b.month));

    setMonthlyData(formattedMonthlyData);

    // 3. Process Daily Data
    const dailyMap: Record<string, number> = {};

    // Initialize map with all dates in range to avoid gaps (if dates are selected)
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dailyMap[d.toISOString().split('T')[0]] = 0;
      }
    }

    transactions.forEach(t => {
      // Only count expenses for daily trend
      if (t.amount < 0) {
        // If we initialized the map, only count if it exists (within range), else add it
        if (Object.keys(dailyMap).length === 0 || dailyMap[t.date] !== undefined) {
          dailyMap[t.date] = (dailyMap[t.date] || 0) + Math.abs(t.amount);
        }
      }
    });

    const formattedDailyData = Object.entries(dailyMap).map(([date, amount]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rawDate: date, // Keep for sorting
      amount
    })).sort((a, b) => new Date(a.rawDate).getTime() - new Date(b.rawDate).getTime());

    setDailyData(formattedDailyData);

  }, [transactions, startDate, endDate]);

  // Load transactions on mount with default date range
  useEffect(() => {
    if (status === 'authenticated') {
      fetchTransactions(startDate, endDate);
    } else if (status === 'unauthenticated') {
      setInitialLoading(false);
    }
  }, [status]);

  const fetchTransactions = async (start?: string, end?: string) => {
    try {
      let url = '/api/finsight/sync';
      if (start && end) {
        url += `?startDate=${start}&endDate=${end}`;
      }
      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.transactions) {
          setTransactions(data.transactions);
          setCurrentPage(1); // Reset to first page
        }
      }
    } catch (error) {
      console.error("Failed to fetch transactions", error);
      showToast('error', 'Failed to fetch transactions. Please try again.');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSync = async () => {
    setLoading(true);
    try {
      // Format dates for Gmail API (YYYY/MM/DD)
      const formattedStartDate = startDate ? startDate.replace(/-/g, '/') : undefined;
      const formattedEndDate = endDate ? endDate.replace(/-/g, '/') : undefined;

      const res = await fetch('/api/finsight/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maxResults: 1000, // Scan more emails
          afterDate: formattedStartDate,
          beforeDate: formattedEndDate,
        })
      });

      if (res.status === 401) {
        showToast('warning', 'Please sign in again to grant Gmail access.');
        signIn('google');
        return;
      }

      const data = await res.json();

      if (data.error && data.error.includes('insufficient authentication scopes')) {
        showToast('error', 'Gmail access required! Please sign out and sign in again to grant Gmail permissions.');
        return;
      }

      if (data.error) {
        showToast('error', `Sync failed: ${data.error}`);
        return;
      }

      if (data.transactions) {
        setTransactions(data.transactions);
        if (data.synced > 0) {
          showToast('success', `✅ Synced ${data.synced} new transaction${data.synced > 1 ? 's' : ''}!`);
        } else {
          showToast('info', 'No new transactions found in the selected date range.');
        }
      }
    } catch (error) {
      console.error("Sync failed", error);
      showToast('error', 'Failed to sync. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDateFilter = () => {
    if (startDate && endDate) {
      fetchTransactions(startDate, endDate);
      showToast('success', `Filtered transactions from ${startDate} to ${endDate}`);
    }
    setShowDateFilter(false);
  };

  const clearDateFilter = () => {
    const defaults = getDefaultDateRange();
    setStartDate(defaults.start);
    setEndDate(defaults.end);
    fetchTransactions(defaults.start, defaults.end);
    showToast('info', 'Date filter reset to last 1 month');
  };

  // Export to Excel/CSV
  const handleExport = () => {
    if (filteredTransactions.length === 0) {
      showToast('warning', 'No transactions to export');
      return;
    }

    const data = filteredTransactions.map(tx => ({
      Date: tx.date,
      Merchant: tx.merchant,
      Category: tx.category,
      Amount: tx.amount,
      Currency: tx.currency || 'INR',
      Source: tx.source,
      Status: tx.status,
      Description: tx.metadata?.subject || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

    // Auto-width columns
    const max_width = data.reduce((w, r) => Math.max(w, r.Merchant.length), 10);
    worksheet["!cols"] = [{ wch: 12 }, { wch: max_width }, { wch: 15 }, { wch: 10 }, { wch: 8 }, { wch: 10 }, { wch: 10 }, { wch: 30 }];

    XLSX.writeFile(workbook, `finsight_transactions_${startDate}_to_${endDate}.xlsx`);

    showToast('success', `Exported ${filteredTransactions.length} transactions to Excel`);
  };

  // Calculate stats
  useEffect(() => {
    const expenses = transactions.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0);
    const income = transactions.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);

    // Determine primary currency (most common)
    const currencyCounts: Record<string, number> = {};
    transactions.forEach(t => {
      const curr = t.currency || 'INR';
      currencyCounts[curr] = (currencyCounts[curr] || 0) + 1;
    });
    const primaryCurrency = Object.entries(currencyCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'INR';

    setStats({
      expenses: Math.abs(expenses),
      income: income,
      count: transactions.length,
      primaryCurrency
    });
  }, [transactions]);

  // Filter and Sort transactions
  const filteredTransactions = transactions
    .filter(tx => {
      const matchesSearch = tx.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(tx.category);

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === undefined || bValue === undefined) return 0;

      if (sortConfig.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex);

  const handleSort = (key: keyof Transaction | 'amount') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleTransactionClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const SortIcon = ({ column }: { column: keyof Transaction | 'amount' }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />;
    return sortConfig.direction === 'asc' ?
      <ChevronUp className="h-3 w-3 ml-1 text-emerald-500" /> :
      <ChevronDown className="h-3 w-3 ml-1 text-emerald-500" />;
  };

  // Category icon mapping
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Food & Drink': return <Utensils className="h-3 w-3" />;
      case 'Transport': return <CreditCard className="h-3 w-3" />;
      case 'Travel': return <Plane className="h-3 w-3" />;
      case 'Shopping': return <ShoppingBag className="h-3 w-3" />;
      case 'Subscription': return <TrendingDown className="h-3 w-3" />;
      case 'Payment': return <Wallet className="h-3 w-3" />;
      default: return <FileText className="h-3 w-3" />;
    }
  };

  // Format amount with currency
  const formatAmount = (amount: number, currency?: string) => {
    const curr = currency || 'INR';
    const symbol = CURRENCY_SYMBOLS[curr] || curr + ' ';
    return `${amount > 0 ? '+' : ''}${symbol}${Math.abs(amount).toFixed(2)}`;
  };

  if (status === 'loading' || initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin" />
          <p className="text-muted-foreground">Loading FinSight...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Wallet className="h-6 w-6 text-emerald-500" />
            FinSight
          </h1>
          <p className="text-muted-foreground text-sm">
            Automated Expense Tracking from your Inbox
            {startDate && endDate && (
              <span className="ml-2 text-emerald-500 font-medium">
                ({startDate} to {endDate})
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {!session && (
            <Button variant="outline" onClick={() => signIn("google")}>
              <Mail className="h-4 w-4 mr-2" />
              Connect Gmail
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => setShowDateFilter(!showDateFilter)}
            className={startDate && endDate ? 'ring-1 ring-emerald-500' : ''}
          >
            <CalendarDays className="h-4 w-4 mr-2" />
            {startDate && endDate ? `${startDate} to ${endDate}` : 'Date Range'}
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={transactions.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowCategoryFilter(!showCategoryFilter)}
            className={selectedCategories.length > 0 ? 'ring-1 ring-emerald-500 bg-emerald-500/10' : ''}
          >
            <Filter className="h-4 w-4 mr-2" />
            Categories {selectedCategories.length > 0 && `(${selectedCategories.length})`}
          </Button>
          <Button variant="outline" onClick={() => setIsAddTransactionOpen(true)} className="border-dashed border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10">
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Button>
          <Button variant="primary" onClick={handleSync} disabled={loading || !session} glow>
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            {loading ? 'Scanning Inbox...' : 'Sync Expenses'}
          </Button>
        </div>
      </div>

      {/* Date Filter Panel */}
      {showDateFilter && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-card-bg border border-card-border"
        >
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-background border border-card-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-background border border-card-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <Button variant="primary" onClick={handleDateFilter} disabled={!startDate || !endDate}>
              Apply Filter
            </Button>
            <Button variant="ghost" onClick={clearDateFilter}>
              <X className="h-4 w-4 mr-1" />
              Reset to Last Month
            </Button>
          </div>
        </motion.div>
      )}

      {/* Category Filter Panel */}
      {showCategoryFilter && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-card-bg border border-card-border"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Filter by Category</span>
              {selectedCategories.length > 0 && (
                <button
                  onClick={() => setSelectedCategories([])}
                  className="text-xs text-emerald-500 hover:text-emerald-400"
                >
                  Clear All
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_LIST.map(category => {
                const isSelected = selectedCategories.includes(category);
                return (
                  <button
                    key={category}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedCategories(selectedCategories.filter(c => c !== category));
                      } else {
                        setSelectedCategories([...selectedCategories, category]);
                      }
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5",
                      isSelected
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-500"
                        : "bg-background border-card-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {getCategoryIcon(category)}
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-card-bg border border-card-border"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
              <ArrowDownRight className="h-5 w-5" />
            </div>
            <span className="text-muted-foreground text-sm font-medium">Total Expenses</span>
          </div>
          <span className="text-2xl font-bold text-foreground">
            {CURRENCY_SYMBOLS[stats.primaryCurrency]}{stats.expenses.toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground ml-2">
            {startDate && endDate ? `${startDate} - ${endDate}` : 'All Time'}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-card-bg border border-card-border"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
              <ArrowUpRight className="h-5 w-5" />
            </div>
            <span className="text-muted-foreground text-sm font-medium">Total Income</span>
          </div>
          <span className="text-2xl font-bold text-foreground">
            {CURRENCY_SYMBOLS[stats.primaryCurrency]}{stats.income.toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground ml-2">
            {startDate && endDate ? `${startDate} - ${endDate}` : 'All Time'}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl bg-card-bg border border-card-border"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-violet-500/10 text-violet-500">
              <FileText className="h-5 w-5" />
            </div>
            <span className="text-muted-foreground text-sm font-medium">Transactions Found</span>
          </div>
          <span className="text-2xl font-bold text-foreground">{stats.count}</span>
          <span className="text-xs text-muted-foreground ml-2">Via Gmail Scan</span>
        </motion.div>
      </div>

      {/* Visual Insights / Charts */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-2xl bg-card-bg border border-card-border h-[400px]"
          >
            <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-violet-500" />
              Category Breakdown
            </h3>
            <div className="h-full pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'var(--card-bg)',
                      borderColor: 'var(--card-border)',
                      color: 'var(--foreground)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    itemStyle={{ color: 'var(--foreground)' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    wrapperStyle={{ color: 'var(--muted-foreground)', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="p-6 rounded-2xl bg-card-bg border border-card-border h-[400px]"
          >
            <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-500" />
              Monthly Spending Trends
            </h3>
            <div className="h-full pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${CURRENCY_SYMBOLS[stats.primaryCurrency]}${value}`}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'var(--card-bg)',
                      borderColor: 'var(--card-border)',
                      color: 'var(--foreground)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    itemStyle={{ color: 'var(--foreground)' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    wrapperStyle={{ color: 'var(--muted-foreground)', fontSize: '12px' }}
                  />
                  <Bar dataKey="expenses" fill="#10b981" radius={[4, 4, 0, 0]} name="Expenses" />
                  <Bar dataKey="income" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Income" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <TopMerchantsWidget transactions={transactions} currency={stats.primaryCurrency} />
        </div>
      )}

      {/* Daily Trend Chart (Full Width) */}
      {transactions.length > 0 && dailyData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl bg-card-bg border border-card-border h-[350px]"
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-emerald-500" />
            Daily Spending Trend
          </h3>
          <div className="h-full pb-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={30}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${CURRENCY_SYMBOLS[stats.primaryCurrency]}${value}`}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'var(--card-bg)',
                    borderColor: 'var(--card-border)',
                    color: 'var(--foreground)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                  itemStyle={{ color: 'var(--foreground)' }}
                  formatter={(value: number | undefined) => [`${CURRENCY_SYMBOLS[stats.primaryCurrency]}${(value || 0).toFixed(2)}`, 'Spent']}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAmount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Blotter / Transaction List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="border border-card-border rounded-2xl bg-card-bg overflow-hidden"
      >
        {/* Toolbar */}
        <div className="p-4 border-b border-card-border flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search merchants, categories..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // Reset to first page on search
              }}
              className="w-full bg-background border border-card-border rounded-lg pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="text-sm text-muted-foreground flex items-center">
            Showing {startIndex + 1}-{Math.min(endIndex, filteredTransactions.length)} of {filteredTransactions.length}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-card-bg z-10">
              <tr className="border-b border-card-border bg-card-bg/90 backdrop-blur text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <th
                  className="px-6 py-4 cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center">
                    Date <SortIcon column="date" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('merchant')}
                >
                  <div className="flex items-center">
                    Merchant <SortIcon column="merchant" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center">
                    Category <SortIcon column="category" />
                  </div>
                </th>
                <th className="px-6 py-4">Source</th>
                <th
                  className="px-6 py-4 text-right cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center justify-end">
                    Amount <SortIcon column="amount" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    {transactions.length === 0
                      ? 'No transactions found. Click "Sync Expenses" to scan your Gmail.'
                      : 'No transactions match your search.'}
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((tx, index) => (
                  <motion.tr
                    key={tx.emailId || tx._id || index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.01 }}
                    onClick={() => handleTransactionClick(tx)}
                    className="group hover:bg-foreground/5 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-muted-foreground/50" />
                        {tx.date}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-foreground truncate max-w-[200px]">
                        {tx.merchant}
                      </div>
                      {tx.metadata?.subject && (
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {tx.metadata.subject}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                        {getCategoryIcon(tx.category)}
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      Via {tx.source}
                    </td>
                    <td className={cn(
                      "px-6 py-4 text-sm font-bold text-right whitespace-nowrap",
                      tx.amount > 0 ? "text-emerald-500" : "text-foreground"
                    )}>
                      {formatAmount(tx.amount, tx.currency)}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-card-border flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTransaction(null);
        }}
      />
    </div>
  );
}
