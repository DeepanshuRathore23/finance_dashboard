"use client";

import { useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from "recharts";
import { useApp } from "@/lib/context";
import { getMonthlyData, formatINR } from "@/lib/data";

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="p-3" style={{
      background: "var(--bg-card)",
      borderColor: "var(--border-md)"
    }}>
      
      <p className="">
        {label}
      </p>

      {payload.map((item: any, i: number) => (
        <div key={i} className="flex text-sm mb-1">
          <span className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: item.color }}
            />
            {item.name}
          </span>

          <span className="font-semibold">
            {formatINR(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BalanceTrend() {
  const { state } = useApp();
  const data = useMemo(() => getMonthlyData(state.transactions), [state.transactions]);

  return (
    <div className="card p-5 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>Balance Trend</h3>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>Last 6 months</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold"
          style={{ background: "var(--accent-bg)", color: "var(--accent)" }}>
          Monthly
        </div>
      </div>
      <ResponsiveContainer width="100%" height={230}>
        <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: "var(--text-3)", fontSize: 12, fontFamily: "var(--font-body)" }}
            axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--text-3)", fontSize: 11, fontFamily: "var(--font-body)" }}
            axisLine={false} tickLine={false} tickFormatter={v => formatINR(v)} width={58} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--border-md)", strokeWidth: 1 }} />
          <Area type="monotone" dataKey="balance" name="balance" stroke="var(--accent)"
            strokeWidth={2.5} fill="url(#balGrad)"
            dot={{ fill: "var(--accent)", r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "var(--accent)", strokeWidth: 2, stroke: "var(--bg-card)" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function IncomeExpenseBar() {
  const { state } = useApp();
  const data = useMemo(() => getMonthlyData(state.transactions), [state.transactions]);

  return (
    <div className="card p-5 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>Income vs Expenses</h3>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>Monthly comparison</p>
        </div>
      </div>
      <div className="flex gap-4 mb-4">
        {[{ label: "Income", color: "var(--green)" }, { label: "Expenses", color: "var(--red)" }].map(item => (
          <div key={item.label} className="flex items-center gap-2 text-xs" style={{ color: "var(--text-2)" }}>
            <div className="w-3 h-2 rounded" style={{ background: item.color }} />
            {item.label}
          </div>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barGap={4} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: "var(--text-3)", fontSize: 12, fontFamily: "var(--font-body)" }}
            axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--text-3)", fontSize: 11, fontFamily: "var(--font-body)" }}
            axisLine={false} tickLine={false} tickFormatter={v => formatINR(v)} width={58} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--border)"}} />
          <Bar dataKey="income" name="income" fill="var(--green)" radius={[5, 5, 0, 0]}  />
          <Bar dataKey="expenses" name="expenses" fill="var(--red)" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
