"use client";

import { useApp } from "@/lib/context";
import { useRouter } from "next/navigation";
import { formatINRFull, CATEGORY_COLORS } from "@/lib/data";
import { ArrowRight } from "lucide-react";

export default function RecentTransactions() {
  const { state } = useApp();
  const router = useRouter();
  const recent = state.transactions.slice(0, 7);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>
            Recent Transactions
          </h3>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>Latest activity</p>
        </div>
        <button onClick={() => router.push("/transactions")}
          className="btn btn-ghost text-xs gap-1.5 py-2 px-3">
          View all <ArrowRight size={13} />
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="py-10 text-center" style={{ color: "var(--text-3)" }}>
          No transactions yet
        </div>
      ) : (
        <div className="space-y-1">
          {recent.map((t) => {
            const color = CATEGORY_COLORS[t.category];
            return (
              <div key={t.id} className="table-row" style={{ gridTemplateColumns: "auto 1fr auto" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mr-3 flex-shrink-0"
                  style={{ background: `${color}18` }}>
                  <span className="text-sm" role="img">
                    {getCatEmoji(t.category)}
                  </span>
                </div>
                <div className="min-w-0">
                  {/* <div className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>
                    {t.merchant}
                  </div> */}
                  <div className="text-xs" style={{ color: "var(--text-3)" }}>
                    {t.category} · {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </div>
                </div>
                <div className={`text-sm font-bold tabular ml-4 ${t.type === "income" ? "text-green-400" : ""}`}
                  style={{ color: t.type === "income" ? "var(--green)" : "var(--text-1)" }}>
                  {t.type === "income" ? "+" : "−"}{formatINRFull(t.amount)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getCatEmoji(cat: string): string {
  const map: Record<string, string> = {
    "Food & Dining": "🍜", Transport: "🚗", Shopping: "🛍️",
    Entertainment: "🎬", Health: "💊", Housing: "🏠",
    Utilities: "⚡", Salary: "💰", Freelance: "💻",
    Investment: "📈", Education: "📚", Travel: "✈️", Other: "📦",
  };
  return map[cat] || "💳";
}
