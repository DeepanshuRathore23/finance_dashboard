"use client";

import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from "recharts";
import { useApp } from "@/lib/context";
import { getCategoryData, formatINR } from "@/lib/data";

function ActiveShape(props: any) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value, percent } = props;
  return (
    <g>
      <text x={cx} y={cy - 16} textAnchor="middle"
        style={{ fontSize: 12, fill: "var(--text-3)", fontFamily: "var(--font-body)" }}>
        {payload.category}
      </text>
      <text x={cx} y={cy + 6} textAnchor="middle"
        style={{ fontSize: 20, fontWeight: 700, fill: "var(--text-1)", fontFamily: "var(--font-display)" }}>
        {formatINR(value)}
      </text>
      <text x={cx} y={cy + 26} textAnchor="middle"
        style={{ fontSize: 12, fill: "var(--text-3)", fontFamily: "var(--font-body)" }}>
        {(percent * 100).toFixed(1)}%
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 5}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 8} outerRadius={outerRadius + 10}
        startAngle={startAngle} endAngle={endAngle} fill={fill} opacity={0.6} />
    </g>
  );
}

export default function CategoryChart() {
  const { state } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const data = useMemo(() => getCategoryData(state.transactions), [state.transactions]);

  if (data.length === 0) {
    return (
      <div className="card p-5 flex items-center justify-center" style={{ minHeight: 340 }}>
        <div className="text-center">
          <div className="text-4xl mb-2">🏦</div>
          <p style={{ color: "var(--text-3)" }}>No expense data this month</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="font-display font-bold text-base" style={{ color: "var(--text-1)" }}>
          Spending Breakdown
        </h3>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>Current month by category</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-5 items-center">
        <div className="flex-shrink-0 w-52 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%"
                innerRadius={58} outerRadius={82}
                dataKey="amount" nameKey="category"
                activeIndex={activeIndex}
                activeShape={<ActiveShape />}
                onMouseEnter={(_, i) => setActiveIndex(i)}
                strokeWidth={0}>
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 w-full space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {data.slice(0, 8).map((item, i) => (
            <button key={i} className="w-full text-left rounded-xl px-3 py-2 transition-all"
              style={{ background: activeIndex === i ? `${item.color}18` : "transparent" }}
              onMouseEnter={() => setActiveIndex(i)}>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <span className="flex-1 text-sm truncate font-medium" style={{ color: "var(--text-2)" }}>
                  {item.category}
                </span>
                <span className="text-sm font-bold tabular" style={{ color: "var(--text-1)" }}>
                  {formatINR(item.amount)}
                </span>
              </div>
              <div className="ml-5 progress-bar">
                <div className="progress-fill" style={{ width: `${item.percentage}%`, background: item.color }} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
