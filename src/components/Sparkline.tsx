"use client";
import { useEffect, useState } from "react";

export function Sparkline() {
  const [data, setData] = useState<number[]>([]);

  useEffect(() => {
    fetch('/api/summary')
      .then(r => r.json())
      .then(j => setData(Array.isArray(j.sparkline) ? j.sparkline : []))
      .catch(() => setData([]));
  }, []);

  if (!data.length) {
    return <div className="h-10 w-full bg-white/5 rounded" />;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((v - min) / (max - min || 1)) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 100" className="h-10 w-full">
      <polyline points={points} fill="none" stroke="url(#g)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-start)" />
          <stop offset="100%" stopColor="var(--accent-end)" />
        </linearGradient>
      </defs>
    </svg>
  );
}


