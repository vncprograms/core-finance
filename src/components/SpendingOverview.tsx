type Item = { label: string; valuePct: number };

export function SpendingOverview({ items }: { items: Item[] }) {
  return (
    <div className="space-y-3">
      {items.map((i) => (
        <div key={i.label}>
          <div className="flex justify-between text-xs mb-1"><span>{i.label}</span><span>{i.valuePct}%</span></div>
          <div className="h-2 w-full rounded bg-white/10"><div className="h-2 rounded accent-gradient" style={{ width: `${i.valuePct}%` }} /></div>
        </div>
      ))}
    </div>
  );
}


