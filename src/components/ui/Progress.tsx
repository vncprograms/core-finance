export function Progress({ value = 0, className }: { value?: number; className?: string }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full bg-white/10 rounded-full h-2 ${className || ''}`}>
      <div className="h-2 rounded-full gradient-core-accent" style={{ width: `${width}%` }} />
    </div>
  );
}




