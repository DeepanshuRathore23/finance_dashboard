"use client";

import Sidebar from "@/components/layout/Sidebar";
import SummaryCards from "@/components/ui/SummaryCards";
import { BalanceTrend, IncomeExpenseBar } from "@/components/charts/BalanceChart";
import CategoryChart from "@/components/charts/CategoryChart";
import RecentTransactions from "@/components/ui/RecentTransactions";
import { useApp } from "@/lib/context";

export default function DashboardPage() {
  const { state } = useApp();

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Sidebar />
      <main className="lg:ml-64 pt-14 lg:pt-0">
        <div className="p-5 lg:p-8 max-w-[1400px] mx-auto">
          {/* Header */}
          <div className="mb-8 anim-fade-up">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display text-3xl font-bold" style={{ color: "var(--text-1)" }}>
                Hello 👋
              </h1>
            </div>
            <p style={{ color: "var(--text-3)" }}>
              Here&apos;s your financial overview for{" "}
              <span style={{ color: "var(--text-2)" }}>March 2026</span>
            </p>
          </div>

          {/* Summary Cards */}
          <SummaryCards />

          {/* Charts row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-5">
            <BalanceTrend />
            <IncomeExpenseBar />
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mt-4">
            <div className="xl:col-span-3">
              <RecentTransactions />
            </div>
            <div className="xl:col-span-2">
              <CategoryChart />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
