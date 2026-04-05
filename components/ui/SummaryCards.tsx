"use client";

import { useMemo } from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useApp } from "@/lib/context";
import { formatINRFull } from "@/lib/data";

export default function SummaryCards() {
  const { state } = useApp();

  const stats = useMemo(() => {
    const cur = state.transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === 2 && d.getFullYear() === 2026;
    });
    const prev = state.transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === 1 && d.getFullYear() === 2026;
    });
    const income = cur.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expenses = cur.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const prevIncome = prev.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const prevExpenses = prev.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const totalBalance = state.transactions.reduce((s, t) => t.type === "income" ? s + t.amount : s - t.amount, 0);

    return {
      totalBalance,
      income,
      expenses,
      savings: income - expenses,
      savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0,
      incomeChange: prevIncome > 0 ? ((income - prevIncome) / prevIncome) * 100 : 0,
      expenseChange: prevExpenses > 0 ? ((expenses - prevExpenses) / prevExpenses) * 100 : 0,
    };
  }, [state.transactions]);

  const cards = [
    {
      label: "Total Balance",
      sublabel: "All-time net",
      value: formatINRFull(stats.totalBalance),
      icon: Wallet,
      color: "var(--accent)",
      bg: "var(--accent-bg)",
      change: null as number | null,
      positive: true,
    },
    {
      label: "Income",
      sublabel: "This month",
      value: formatINRFull(stats.income),
      icon: TrendingUp,
      color: "var(--green)",
      bg: "var(--green-bg)",
      change: stats.incomeChange,
      positive: stats.incomeChange >= 0,
    },
    {
      label: "Expenses",
      sublabel: "This month",
      value: formatINRFull(stats.expenses),
      icon: TrendingDown,
      color: "var(--red)",
      bg: "var(--red-bg)",
      change: stats.expenseChange,
      positive: stats.expenseChange <= 0, // lower expenses = positive
      invertArrow: true,
    },
    {
      label: "Savings",
      sublabel: `${stats.savingsRate.toFixed(1)}% savings rate`,
      value: formatINRFull(stats.savings),
      icon: PiggyBank,
      color: "var(--amber)",
      bg: "var(--amber-bg)",
      change: stats.savingsRate,
      positive: stats.savingsRate >= 20,
      isRate: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 stagger">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="card p-5 group">
            {/* Icon + change */}
            <div className="flex items-start justify-between mb-4">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: c.bg }}>
                <Icon size={20} style={{ color: c.color }} strokeWidth={1.8} />
              </div>
              {c.change !== null && (
                <div className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold ${c.positive ? "chip-up" : "chip-down"}`}>
                  {c.positive
                    ? <ArrowUpRight size={12} />
                    : <ArrowDownRight size={12} />}
                  {c.isRate
                    ? `${Math.abs(c.change).toFixed(1)}%`
                    : `${Math.abs(c.change).toFixed(1)}%`}
                </div>
              )}
            </div>

            {/* Value */}
            <div className="tabular font-display text-2xl font-bold leading-none mb-1.5" style={{ color: "var(--text-1)" }}>
              {c.value}
            </div>
            <div className="text-sm font-semibold" style={{ color: "var(--text-2)" }}>{c.label}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>{c.sublabel}</div>
          </div>
        );
      })}
    </div>
  );
}
