"use client";

import { useState } from "react";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const datasets: Record<string, number[]> = {
  "This Week": [20, 45, 70, 68, 38, 52, 85],
  "Last Week": [35, 30, 55, 60, 50, 65, 58],
};

export default function ProgressChart() {
  const [range, setRange] = useState("This Week");
  const values = datasets[range];

  const w = 420;
  const h = 180;
  const pad = 24;
  const pts = values.map((v, i) => ({
    x: pad + (i * (w - pad * 2)) / (values.length - 1),
    y: h - pad - (v / 100) * (h - pad * 2),
  }));
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x},${h - pad} L${pts[0].x},${h - pad} Z`;

  return (
    <section className="rounded-2xl bg-violet-50/80 p-6 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">Your Progress</h2>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
        >
          {Object.keys(datasets).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <path d={area} className="fill-violet-200/50" />
        <path d={line} fill="none" strokeWidth="2.5" className="stroke-violet-500" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="5" className="fill-violet-500" />
        ))}
      </svg>
      <div className="flex justify-between px-2 text-xs text-slate-500">
        {days.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </section>
  );
}