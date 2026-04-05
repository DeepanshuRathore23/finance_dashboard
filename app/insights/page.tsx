"use client";

import { useMemo } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";
import {
  TrendingUp, TrendingDown, Zap, Target, Award,
  AlertTriangle, CheckCircle, ArrowUpRight, ArrowDownRight, BarChart3
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import { useApp } from "@/lib/context";
import {
  getCategoryData, getMonthlyData,
  formatINR, formatINRFull, CATEGORY_COLORS
} from "@/lib/data";
import { TransactionCategory } from "@/types";

const CAT_EMOJI: Record<string, string> = {
  "Food & Dining":"🍜","Transport":"🚗","Shopping":"🛍️",
  "Entertainment":"🎬","Health":"💊","Housing":"🏠",
  "Utilities":"⚡","Salary":"💰","Freelance":"💻",
  "Investment":"📈","Education":"📚","Travel":"✈️","Other":"📦",
};

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--bg-card)", border: "1px solid var(--border-md)",
      borderRadius: 12, padding: "10px 14px", boxShadow: "var(--shadow-lg)",
      fontFamily: "var(--font-body)"
    }}>
      <p className="text-xs font-bold mb-1.5 uppercase tracking-widest" style={{ color: "var(--text-3)" }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <span className="text-sm" style={{ color: "var(--text-2)" }}>{p.name}</span>
          <span className="text-sm font-bold tabular" style={{ color: "var(--text-1)" }}>{formatINR(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function InsightsPage() {
  const { state } = useApp();

  const insights = useMemo(() => {
    const monthlyData = getMonthlyData(state.transactions);
    const categoryData = getCategoryData(state.transactions);

    const cur = monthlyData[monthlyData.length - 1] || { income: 0, expenses: 0, balance: 0, month: "" };
    const prev = monthlyData[monthlyData.length - 2] || { income: 0, expenses: 0, balance: 0, month: "" };

    const savingsRate = cur.income > 0 ? ((cur.income - cur.expenses) / cur.income) * 100 : 0;
    const expenseChange = prev.expenses > 0 ? ((cur.expenses - prev.expenses) / prev.expenses) * 100 : 0;
    const incomeChange = prev.income > 0 ? ((cur.income - prev.income) / prev.income) * 100 : 0;

    // Daily average spend this month
    const daysInMonth = 31;
    const avgDailySpend = cur.expenses / daysInMonth;

    // Top category
    const topCat = categoryData[0];

    // Spending radar data (normalized 0-100)
    const maxAmt = Math.max(...categoryData.map(c => c.amount), 1);
    const radarData = categoryData.slice(0, 7).map(c => ({
      category: c.category.split(" ")[0],
      value: Math.round((c.amount / maxAmt) * 100),
      fullName: c.category,
      amount: c.amount,
    }));

    // Monthly balance trend for small area chart
    const balanceTrend = monthlyData.map(m => ({
      month: m.month,
      savings: m.income - m.expenses,
    }));

    // Observations / callouts
    const observations = [];
    if (savingsRate >= 30) observations.push({ type: "good", text: `Excellent savings rate of ${savingsRate.toFixed(1)}% this month` });
    else if (savingsRate >= 15) observations.push({ type: "ok", text: `Decent savings rate of ${savingsRate.toFixed(1)}% — aim for 30%+` });
    else observations.push({ type: "warn", text: `Low savings rate (${savingsRate.toFixed(1)}%). Try reducing discretionary spend` });

    if (expenseChange < -5) observations.push({ type: "good", text: `Expenses dropped ${Math.abs(expenseChange).toFixed(1)}% vs last month — great control!` });
    else if (expenseChange > 15) observations.push({ type: "warn", text: `Expenses rose ${expenseChange.toFixed(1)}% vs last month — review spending` });

    if (topCat && topCat.percentage > 40)
      observations.push({ type: "warn", text: `${topCat.category} is ${topCat.percentage.toFixed(1)}% of your expenses — consider a budget` });

    if (incomeChange > 10)
      observations.push({ type: "good", text: `Income grew ${incomeChange.toFixed(1)}% vs last month 🎉` });

    return {
      monthlyData, categoryData, cur, prev,
      savingsRate, expenseChange, incomeChange,
      avgDailySpend, topCat, radarData, balanceTrend, observations,
    };
  }, [state.transactions]);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Sidebar />
      <main className="lg:ml-64 pt-14 lg:pt-0">
        <div className="p-5 lg:p-8 max-w-[1200px] mx-auto">

          {/* Header */}
          <div className="mb-8 anim-fade-up">
            <h1 className="font-display text-3xl font-bold" style={{ color: "var(--text-1)" }}>Insights</h1>
            <p className="mt-1 text-sm" style={{ color: "var(--text-3)" }}>
              AI-style financial intelligence for March 2026
            </p>
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5 stagger">
            {[
              {
                label: "Savings Rate", value: `${insights.savingsRate.toFixed(1)}%`,
                sub: "this month", icon: Target, color: "var(--accent)",
                bg: "var(--accent-bg)", good: insights.savingsRate >= 20,
              },
              {
                label: "Avg Daily Spend", value: formatINR(insights.avgDailySpend),
                sub: "per day", icon: BarChart3, color: "var(--amber)",
                bg: "var(--amber-bg)", good: true,
              },
              {
                label: "Expense Change", value: `${insights.expenseChange >= 0 ? "+" : ""}${insights.expenseChange.toFixed(1)}%`,
                sub: "vs last month", icon: insights.expenseChange >= 0 ? TrendingUp : TrendingDown,
                color: insights.expenseChange <= 0 ? "var(--green)" : "var(--red)",
                bg: insights.expenseChange <= 0 ? "var(--green-bg)" : "var(--red-bg)",
                good: insights.expenseChange <= 0,
              },
              {
                label: "Income Change", value: `${insights.incomeChange >= 0 ? "+" : ""}${insights.incomeChange.toFixed(1)}%`,
                sub: "vs last month", icon: insights.incomeChange >= 0 ? ArrowUpRight : ArrowDownRight,
                color: insights.incomeChange >= 0 ? "var(--green)" : "var(--red)",
                bg: insights.incomeChange >= 0 ? "var(--green-bg)" : "var(--red-bg)",
                good: insights.incomeChange >= 0,
              },
            ].map((k, i) => (
              <div key={i} className="card p-4">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: k.bg }}>
                  <k.icon size={18} style={{ color: k.color }} strokeWidth={1.8} />
                </div>
                <div className="font-display text-2xl font-bold tabular" style={{ color: "var(--text-1)" }}>{k.value}</div>
                <div className="text-sm font-semibold mt-0.5" style={{ color: "var(--text-2)" }}>{k.label}</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Observations */}
          {insights.observations.length > 0 && (
            <div className="card p-5 mb-5 anim-fade-up" style={{ animationDelay: "80ms" }}>
              <div className="flex items-center gap-2 mb-4">
                <Zap size={16} style={{ color: "var(--accent)" }} />
                <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>
                  Smart Observations
                </h3>
              </div>
              <div className="space-y-3">
                {insights.observations.map((obs, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl"
                    style={{
                      background: obs.type === "good" ? "var(--green-bg)" : obs.type === "warn" ? "var(--red-bg)" : "var(--amber-bg)",
                    }}>
                    {obs.type === "good"
                      ? <CheckCircle size={16} style={{ color: "var(--green)", flexShrink: 0, marginTop: 1 }} />
                      : <AlertTriangle size={16} style={{ color: obs.type === "warn" ? "var(--red)" : "var(--amber)", flexShrink: 0, marginTop: 1 }} />}
                    <p className="text-sm" style={{ color: "var(--text-1)" }}>{obs.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5">
            {/* Savings trend */}
            <div className="card p-5 anim-fade-up" style={{ animationDelay: "120ms" }}>
              <h3 className="font-display font-bold text-base mb-1" style={{ color: "var(--text-1)" }}>
                Savings Over Time
              </h3>
              <p className="text-xs mb-5" style={{ color: "var(--text-3)" }}>Net income minus expenses per month</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={insights.balanceTrend} margin={{ top: 5, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--green)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--green)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "var(--text-3)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "var(--text-3)", fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={v => formatINR(v)} width={60} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="savings" name="savings" stroke="var(--green)"
                    strokeWidth={2.5} fill="url(#savGrad)"
                    dot={{ fill: "var(--green)", r: 3, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "var(--green)", stroke: "var(--bg-card)", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Spending radar */}
            <div className="card p-5 anim-fade-up" style={{ animationDelay: "160ms" }}>
              <h3 className="font-display font-bold text-base mb-1" style={{ color: "var(--text-1)" }}>
                Spending Profile
              </h3>
              <p className="text-xs mb-3" style={{ color: "var(--text-3)" }}>Relative spending intensity by category</p>
              <ResponsiveContainer width="100%" height={210}>
                <RadarChart data={insights.radarData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="category"
                    tick={{ fill: "var(--text-3)", fontSize: 11, fontFamily: "var(--font-body)" }} />
                  <Radar name="Spending" dataKey="value" stroke="var(--accent)"
                    fill="var(--accent)" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top categories table */}
          <div className="card p-5 mb-5 anim-fade-up" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center gap-2 mb-4">
              <Award size={16} style={{ color: "var(--amber)" }} />
              <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>
                Top Spending Categories — March 2026
              </h3>
            </div>
            {insights.categoryData.length === 0 ? (
              <p style={{ color: "var(--text-3)" }}>No expense data this month.</p>
            ) : (
              <div className="space-y-3">
                {insights.categoryData.map((cat, i) => (
                  <div key={i}>
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="text-lg w-7 text-center">{CAT_EMOJI[cat.category] || "📦"}</span>
                      <span className="flex-1 text-sm font-medium" style={{ color: "var(--text-2)" }}>
                        {cat.category}
                      </span>
                      <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                        {cat.count} txn{cat.count !== 1 ? "s" : ""}
                      </span>
                      <span className="text-sm font-bold tabular" style={{ color: "var(--text-1)" }}>
                        {formatINRFull(cat.amount)}
                      </span>
                      <span className="text-xs w-12 text-right font-semibold" style={{ color: cat.color }}>
                        {cat.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="progress-bar ml-10">
                      <div className="progress-fill" style={{ width: `${cat.percentage}%`, background: cat.color }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly comparison table */}
          <div className="card p-5 anim-fade-up" style={{ animationDelay: "240ms" }}>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={16} style={{ color: "var(--accent)" }} />
              <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>
                Monthly Breakdown
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["Month","Income","Expenses","Savings","Rate"].map(h => (
                      <th key={h} className="text-left py-2 px-3 text-xs font-bold uppercase tracking-widest"
                        style={{ color: "var(--text-3)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {insights.monthlyData.map((m, i) => {
                    const savings = m.income - m.expenses;
                    const rate = m.income > 0 ? (savings / m.income) * 100 : 0;
                    const isLast = i === insights.monthlyData.length - 1;
                    return (
                      <tr key={i} style={{
                        borderBottom: "1px solid var(--border)",
                        background: isLast ? "var(--accent-bg)" : "transparent",
                      }}>
                        <td className="py-3 px-3 font-semibold" style={{ color: isLast ? "var(--accent)" : "var(--text-2)" }}>
                          {m.month} {isLast ? "← current" : ""}
                        </td>
                        <td className="py-3 px-3 tabular font-mono text-xs" style={{ color: "var(--green)" }}>
                          {formatINR(m.income)}
                        </td>
                        <td className="py-3 px-3 tabular font-mono text-xs" style={{ color: "var(--red)" }}>
                          {formatINR(m.expenses)}
                        </td>
                        <td className="py-3 px-3 tabular font-mono text-xs"
                          style={{ color: savings >= 0 ? "var(--green)" : "var(--red)" }}>
                          {savings >= 0 ? "+" : ""}{formatINR(savings)}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`badge ${rate >= 20 ? "badge-income" : "badge-expense"}`}>
                            {rate.toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
