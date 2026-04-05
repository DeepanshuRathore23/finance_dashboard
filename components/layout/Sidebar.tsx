"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, ArrowLeftRight, Lightbulb,
  Sun, Moon, Menu, X, ChevronRight, Zap,
  Shield, Eye, Download
} from "lucide-react";
import { useApp } from "@/lib/context";
import { Role } from "@/types";
import { formatINR } from "@/lib/data";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/insights", label: "Insights", icon: Lightbulb },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const go = (href: string) => { router.push(href);  };

  // compute total balance for sidebar
  const totalBalance = state.transactions.reduce(
    (s, t) => (t.type === "income" ? s + t.amount : s - t.amount), 0
  );

  const exportData = () => {
    const csv = [
      ["Date","Description","Merchant","Category","Type","Amount"].join(","),
      ...state.transactions.map(t =>
        [t.date,  t.category, t.type, t.amount].join(",")
      )
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "transactions.csv"; a.click();
  };

  const Inner = () => (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Logo */}
      <div className="p-5 pb-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{ background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)", boxShadow: "0 4px 14px rgba(91,94,244,0.45)" }}>
          <Zap size={18} color="#fff" fill="#fff" />
        </div>
        <div>
          <div className="font-display text-xl font-bold tracking-tight" style={{ color: "var(--text-1)" }}>
            Finova
          </div>
          <div className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
            Finance Dashboard
          </div>
        </div>
      </div>

      {/* Balance chip */}
      <div className="mx-4 mb-4 p-3 rounded-2xl" style={{ background: "var(--accent-bg)", border: "1px solid var(--accent-bdr)" }}>
        <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--accent-2)" }}>
          Net Balance
        </div>
        <div className="font-display text-2xl font-bold tabular" style={{ color: "var(--text-1)" }}>
          {formatINR(totalBalance)}
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 flex-1">
        <div className="text-xs font-bold uppercase tracking-widest px-3 mb-2" style={{ color: "var(--text-3)" }}>
          Navigation
        </div>
        {NAV.map(({ href, label, icon: Icon }) => (
          <button key={href} onClick={() => router.push(href)}
            className={`nav-item w-full mb-0.5 ${pathname === href ? "active" : ""}`}>
            <Icon size={17} strokeWidth={2} />
            <span className="flex-1 text-left">{label}</span>
            {pathname === href && <ChevronRight size={13} />}
          </button>
        ))}
      </nav>

      {/* Role switcher */}
      <div className="mx-4 mt-2 mb-3 p-3.5 rounded-2xl" style={{ background: "var(--bg-input)", border: "1px solid var(--border-md)" }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: "var(--text-3)" }}>
          Role
        </div>
        <div className="flex gap-2 mb-2.5">
          {(["viewer", "admin"] as Role[]).map(r => (
            <button key={r}
              onClick={() => dispatch({ type: "SET_ROLE", payload: r })}
              className="flex-1 py-2 px-1 rounded-xl text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-all"
              style={{
                background: state.role === r ? (r === "admin" ? "var(--accent-bg)" : "var(--amber-bg)") : "transparent",
                color: state.role === r ? (r === "admin" ? "var(--accent)" : "var(--amber)") : "var(--text-3)",
                border: `1px solid ${state.role === r ? (r === "admin" ? "var(--accent-bdr)" : "rgba(245,158,11,0.3)") : "var(--border)"}`,
              }}>
              {r === "admin" ? <Shield size={11} /> : <Eye size={11} />}
              {r}
            </button>
          ))}
        </div>
        <div className="text-xs leading-relaxed" style={{ color: "var(--text-3)" }}>
          {state.role === "admin"
            ? "✦ Can add, edit & delete transactions"
            : "◌ Read-only — switch to Admin to edit"}
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 space-y-1.5">
        {state.role === "admin" && (
          <button onClick={exportData} className="btn btn-secondary w-full text-sm justify-center">
            <Download size={14} /> Export CSV
          </button>
        )}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs" style={{ color: "var(--text-3)" }}>
            {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </span>
          <button onClick={() => dispatch({ type: "TOGGLE_THEME" })} className="btn btn-ghost btn-icon">
            {state.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile topbar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4"
        style={{ height: 56, background: "var(--bg-card)", borderBottom: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%)" }}>
            <Zap size={15} color="#fff" fill="#fff" />
          </div>
          <span className="font-display text-lg font-bold" style={{ color: "var(--text-1)" }}>Finova</span>
        </div>
        <button className="btn btn-ghost btn-icon" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40" onClick={() => setOpen(false)}
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }} />
      )}

      {/* Mobile sidebar */}
      <aside className={`lg:hidden fixed top-0 left-0 z-50 h-full w-72 transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "var(--bg-card)", borderRight: "1px solid var(--border)" }}>
        <Inner />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed top-0 left-0 h-full w-64 z-20"
        style={{ background: "var(--bg-card)", borderRight: "1px solid var(--border)" }}>
        <Inner />
      </aside>
    </>
  );
}
