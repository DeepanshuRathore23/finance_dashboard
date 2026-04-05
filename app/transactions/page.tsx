"use client";

import { useState } from "react";
import {
  Search, Filter, SortAsc, SortDesc, Plus, Pencil, Trash2,
  X, ChevronDown, ArrowUpDown, Calendar
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TransactionModal from "@/components/ui/TransactionModal";
import { useApp, useFilteredTransactions } from "@/lib/context";
import { CATEGORY_COLORS, formatINRFull } from "@/lib/data";
import { Transaction, TransactionCategory, TransactionType } from "@/types";

const CATEGORIES: TransactionCategory[] = [
  "Food & Dining","Transport","Shopping","Entertainment",
  "Health","Housing","Utilities","Salary","Freelance",
  "Investment","Education","Travel","Other",
];

const CAT_EMOJI: Record<string, string> = {
  "Food & Dining":"🍜","Transport":"🚗","Shopping":"🛍️",
  "Entertainment":"🎬","Health":"💊","Housing":"🏠",
  "Utilities":"⚡","Salary":"💰","Freelance":"💻",
  "Investment":"📈","Education":"📚","Travel":"✈️","Other":"📦",
};

export default function TransactionsPage() {
  const { state, dispatch } = useApp();
  const filtered = useFilteredTransactions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const { filters, role } = state;
  const isAdmin = role === "admin";

  const openAdd = () => { setEditTx(null); setModalOpen(true); };
  const openEdit = (t: Transaction) => { setEditTx(t); setModalOpen(true); };
  const confirmDelete = (id: string) => setDeleteId(id);
  const doDelete = () => {
    if (deleteId) dispatch({ type: "DELETE_TRANSACTION", payload: deleteId });
    setDeleteId(null);
  };

  const totalIncome = filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Sidebar />
      <main className="lg:ml-64 pt-14 lg:pt-0">
        <div className="p-5 lg:p-8 max-w-[1200px] mx-auto">

          {/* Header */}
          <div className="flex items-start justify-between mb-6 anim-fade-up">
            <div>
              <h1 className="font-display text-3xl font-bold" style={{ color: "var(--text-1)" }}>
                Transactions
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--text-3)" }}>
                {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                {filtered.length > 0 && (
                  <> &middot; <span style={{ color: "var(--green)" }}>+{formatINRFull(totalIncome)}</span>
                  {" "}<span style={{ color: "var(--red)" }}>−{formatINRFull(totalExpense)}</span></>
                )}
              </p>
            </div>
            {isAdmin && (
              <button onClick={openAdd} className="btn btn-primary">
                <Plus size={16} /> Add Transaction
              </button>
            )}
          </div>

          {/* Search + filter bar */}
          <div className="card p-4 mb-4 anim-fade-up" style={{ animationDelay: "60ms" }}>
            <div className="flex flex-wrap gap-3 items-center">
              {/* Search */}
              <div className="flex-1 min-w-48 relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-3)" }} />
                <input type="text" placeholder="Search transactions..."
                  className="input pl-9"
                  value={filters.search}
                  onChange={e => dispatch({ type: "SET_FILTER", payload: { search: e.target.value } })} />
              </div>

              {/* Type filter */}
              <select className="input" style={{ width: "auto", minWidth: 120 }}
                value={filters.type}
                onChange={e => dispatch({ type: "SET_FILTER", payload: { type: e.target.value as any } })}>
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              {/* Category filter */}
              <select className="input" style={{ width: "auto", minWidth: 150 }}
                value={filters.category}
                onChange={e => dispatch({ type: "SET_FILTER", payload: { category: e.target.value as any } })}>
                <option value="all">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              {/* Sort */}
              <select className="input" style={{ width: "auto", minWidth: 130 }}
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={e => {
                  const [sortBy, sortOrder] = e.target.value.split("-") as ["date"|"amount", "asc"|"desc"];
                  dispatch({ type: "SET_FILTER", payload: { sortBy, sortOrder } });
                }}>
                <option value="date-desc">Newest first</option>
                <option value="date-asc">Oldest first</option>
                <option value="amount-desc">Highest amount</option>
                <option value="amount-asc">Lowest amount</option>
              </select>

              {/* Expand for date filters */}
              <button onClick={() => setFiltersExpanded(!filtersExpanded)}
                className="btn btn-secondary gap-2">
                <Filter size={14} />
                Date
                <ChevronDown size={13} className={`transition-transform ${filtersExpanded ? "rotate-180" : ""}`} />
              </button>

              {/* Reset */}
              {(filters.search || filters.type !== "all" || filters.category !== "all" || filters.dateFrom || filters.dateTo) && (
                <button onClick={() => dispatch({ type: "RESET_FILTERS" })}
                  className="btn btn-ghost gap-1.5 text-sm">
                  <X size={13} /> Clear
                </button>
              )}
            </div>

            {/* Date range */}
            {filtersExpanded && (
              <div className="flex flex-wrap gap-3 mt-3 pt-3" style={{ borderTop: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2">
                  <Calendar size={14} style={{ color: "var(--text-3)" }} />
                  <span className="text-sm" style={{ color: "var(--text-3)" }}>From</span>
                  <input type="date" className="input" style={{ width: "auto" }}
                    value={filters.dateFrom}
                    onChange={e => dispatch({ type: "SET_FILTER", payload: { dateFrom: e.target.value } })} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: "var(--text-3)" }}>To</span>
                  <input type="date" className="input" style={{ width: "auto" }}
                    value={filters.dateTo}
                    onChange={e => dispatch({ type: "SET_FILTER", payload: { dateTo: e.target.value } })} />
                </div>
              </div>
            )}
          </div>

          {/* Table */}
          <div className="card overflow-hidden anim-fade-up" style={{ animationDelay: "120ms" }}>
            {/* Column headers */}
            <div className="hidden sm:grid px-4 py-3 text-xs font-bold uppercase tracking-widest"
              style={{
                gridTemplateColumns: isAdmin ? "1fr 1.4fr 1fr 100px 100px 80px" : "1fr 1.4fr 1fr 100px 100px",
                color: "var(--text-3)",
                borderBottom: "1px solid var(--border)",
              }}>
              <span>Date</span>
              <span>Description</span>
              <span>Category</span>
              <span>Type</span>
              <span className="text-right">Amount</span>
              {isAdmin && <span className="text-right">Actions</span>}
            </div>

            {filtered.length === 0 ? (
              <div className="py-20 text-center">
                <div className="text-5xl mb-3">🔍</div>
                <p className="font-semibold mb-1" style={{ color: "var(--text-2)" }}>No transactions found</p>
                <p className="text-sm" style={{ color: "var(--text-3)" }}>Try adjusting your filters</p>
                <button onClick={() => dispatch({ type: "RESET_FILTERS" })}
                  className="btn btn-secondary mt-4 mx-auto">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {filtered.map((t) => {
                  const color = CATEGORY_COLORS[t.category];
                  return (
                    <div key={t.id}
                      className="hidden sm:grid px-4 py-3.5 items-center transition-colors"
                      style={{
                        gridTemplateColumns: isAdmin ? "1fr 1.4fr 1fr 100px 100px 80px" : "1fr 1.4fr 1fr 100px 100px",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-hover)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>

                      {/* Date */}
                      <div className="font-mono text-xs" style={{ color: "var(--text-3)" }}>
                        {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}
                      </div>

                      {/* Description */}
                      <div>
                        <div className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>{t.merchant}</div>
                        <div className="text-xs truncate" style={{ color: "var(--text-3)" }}>{t.description}</div>
                      </div>

                      {/* Category */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{CAT_EMOJI[t.category]}</span>
                        <span className="text-xs truncate" style={{ color: "var(--text-2)" }}>{t.category}</span>
                      </div>

                      {/* Type badge */}
                      <div>
                        <span className={`badge ${t.type === "income" ? "badge-income" : "badge-expense"}`}>
                          {t.type}
                        </span>
                      </div>

                      {/* Amount */}
                      <div className="text-right">
                        <span className="font-bold tabular text-sm"
                          style={{ color: t.type === "income" ? "var(--green)" : "var(--text-1)" }}>
                          {t.type === "income" ? "+" : "−"}{formatINRFull(t.amount)}
                        </span>
                      </div>

                      {/* Actions */}
                      {isAdmin && (
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(t)} className="btn btn-ghost btn-icon p-1.5"
                            title="Edit">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => confirmDelete(t.id)} className="btn btn-danger btn-icon p-1.5"
                            title="Delete">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Mobile cards */}
                {filtered.map((t) => {
                  const color = CATEGORY_COLORS[t.category];
                  return (
                    <div key={`m-${t.id}`} className="sm:hidden p-4 flex items-center gap-3"
                      style={{ borderBottom: "1px solid var(--border)" }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}18` }}>
                        <span className="text-lg">{CAT_EMOJI[t.category]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm truncate" style={{ color: "var(--text-1)" }}>{t.merchant}</span>
                          <span className="font-bold text-sm tabular ml-2"
                            style={{ color: t.type === "income" ? "var(--green)" : "var(--text-1)" }}>
                            {t.type === "income" ? "+" : "−"}{formatINRFull(t.amount)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs" style={{ color: "var(--text-3)" }}>{t.category}</span>
                          <span style={{ color: "var(--text-3)" }}>·</span>
                          <span className="text-xs font-mono" style={{ color: "var(--text-3)" }}>
                            {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </span>
                        </div>
                      </div>
                      {isAdmin && (
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => openEdit(t)} className="btn btn-ghost btn-icon p-2"><Pencil size={13} /></button>
                          <button onClick={() => confirmDelete(t.id)} className="btn btn-danger btn-icon p-2"><Trash2 size={13} /></button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pagination hint */}
          {filtered.length > 0 && (
            <p className="text-xs text-center mt-4" style={{ color: "var(--text-3)" }}>
              Showing {filtered.length} of {state.transactions.length} total transactions
            </p>
          )}
        </div>
      </main>

      {/* Modal */}
      {modalOpen && (
        <TransactionModal transaction={editTx} onClose={() => setModalOpen(false)} />
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-backdrop">
          <div className="card-glass p-6 w-full max-w-sm anim-scale-in text-center">
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="font-display font-bold text-lg mb-2" style={{ color: "var(--text-1)" }}>
              Delete Transaction?
            </h3>
            <p className="text-sm mb-5" style={{ color: "var(--text-3)" }}>
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn btn-secondary flex-1">Cancel</button>
              <button onClick={doDelete} className="btn btn-danger flex-1 justify-center">
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
