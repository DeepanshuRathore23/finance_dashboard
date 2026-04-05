"use client";

import { useState, useEffect } from "react";
import { X, Plus, Pencil } from "lucide-react";
import { Transaction, TransactionCategory, TransactionType } from "@/types";
import { useApp } from "@/lib/context";
import { CATEGORY_COLORS } from "@/lib/data";

const CATEGORIES: TransactionCategory[] = [
  "Food & Dining","Transport","Shopping","Entertainment",
  "Health","Housing","Utilities","Salary","Freelance",
  "Investment","Education","Travel","Other",
];

const CAT_EMOJI: Record<TransactionCategory, string> = {
  "Food & Dining":"🍜","Transport":"🚗","Shopping":"🛍️",
  "Entertainment":"🎬","Health":"💊","Housing":"🏠",
  "Utilities":"⚡","Salary":"💰","Freelance":"💻",
  "Investment":"📈","Education":"📚","Travel":"✈️","Other":"📦",
};

interface Props {
  transaction?: Transaction | null;
  onClose: () => void;
}

export default function TransactionModal({ transaction, onClose }: Props) {
  const { dispatch } = useApp();
  const isEdit = !!transaction;

  const [form, setForm] = useState({
    description: "",
    merchant: "",
    amount: "",
    category: "Food & Dining" as TransactionCategory,
    type: "expense" as TransactionType,
    date: new Date().toISOString().split("T")[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (transaction) {
      setForm({
        description: transaction.description,
        merchant: transaction.merchant,
        amount: String(transaction.amount),
        category: transaction.category,
        type: transaction.type,
        date: transaction.date,
      });
    }
  }, [transaction]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.description.trim()) e.description = "Required";
    if (!form.merchant.trim()) e.merchant = "Required";
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      e.amount = "Enter a valid positive amount";
    if (!form.date) e.date = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const t: Transaction = {
      id: transaction?.id || Math.random().toString(36).substr(2, 9),
      description: form.description.trim(),
      merchant: form.merchant.trim(),
      amount: Number(form.amount),
      category: form.category,
      type: form.type,
      date: form.date,
    };
    dispatch({ type: isEdit ? "UPDATE_TRANSACTION" : "ADD_TRANSACTION", payload: t });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card-glass w-full max-w-md anim-scale-in"
        style={{ maxHeight: "92vh", overflowY: "auto" }}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-4"
          style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "var(--accent-bg)" }}>
              {isEdit ? <Pencil size={15} style={{ color: "var(--accent)" }} />
                : <Plus size={15} style={{ color: "var(--accent)" }} />}
            </div>
            <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-1)" }}>
              {isEdit ? "Edit Transaction" : "New Transaction"}
            </h2>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-icon"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest mb-2.5"
              style={{ color: "var(--text-3)" }}>Type</label>
            <div className="flex gap-2.5">
              {(["income","expense"] as TransactionType[]).map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                  className="flex-1 py-2.5 px-4 rounded-2xl text-sm font-bold capitalize transition-all"
                  style={{
                    background: form.type === t
                      ? t === "income" ? "var(--green-bg)" : "var(--red-bg)"
                      : "var(--bg-input)",
                    color: form.type === t
                      ? t === "income" ? "var(--green)" : "var(--red)"
                      : "var(--text-3)",
                    border: `1.5px solid ${form.type === t
                      ? t === "income" ? "rgba(16,212,142,0.3)" : "rgba(249,101,121,0.3)"
                      : "var(--border-md)"}`,
                  }}>
                  {t === "income" ? "↑ Income" : "↓ Expense"}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "var(--text-3)" }}>Amount (₹)</label>
            <input type="number" className="input font-mono text-lg font-bold"
              value={form.amount} min="0" placeholder="0.00"
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
            {errors.amount && <p className="text-xs mt-1.5" style={{ color: "var(--red)" }}>{errors.amount}</p>}
          </div>

          {/* Description + Merchant */}
          {[
            { key: "description", label: "Description", placeholder: "e.g. Lunch with team" },
            { key: "merchant", label: "Merchant / Source", placeholder: "e.g. Swiggy" },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: "var(--text-3)" }}>{f.label}</label>
              <input type="text" className="input" placeholder={f.placeholder}
                value={(form as any)[f.key]}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} />
              {errors[f.key] && <p className="text-xs mt-1.5" style={{ color: "var(--red)" }}>{errors[f.key]}</p>}
            </div>
          ))}

          {/* Category */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest mb-2.5"
              style={{ color: "var(--text-3)" }}>Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(cat => {
                const active = form.category === cat;
                const color = CATEGORY_COLORS[cat];
                return (
                  <button key={cat} onClick={() => setForm(f => ({ ...f, category: cat }))}
                    className="py-2 px-1 rounded-xl text-xs font-semibold text-center transition-all flex flex-col items-center gap-1"
                    style={{
                      background: active ? `${color}18` : "var(--bg-input)",
                      color: active ? color : "var(--text-3)",
                      border: `1.5px solid ${active ? `${color}45` : "var(--border)"}`,
                    }}>
                    <span>{CAT_EMOJI[cat]}</span>
                    <span className="leading-tight">{cat.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest mb-2"
              style={{ color: "var(--text-3)" }}>Date</label>
            <input type="date" className="input"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            {errors.date && <p className="text-xs mt-1.5" style={{ color: "var(--red)" }}>{errors.date}</p>}
          </div>
        </div>

        <div className="p-5 pt-0 flex gap-3">
          <button onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
          <button onClick={submit} className="btn btn-primary flex-1">
            {isEdit ? <Pencil size={15} /> : <Plus size={15} />}
            {isEdit ? "Update" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}
