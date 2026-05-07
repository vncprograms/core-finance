
export function parsePlaidDate(dateStr: string | undefined | null): Date | null {
  if (!dateStr) return null;
  const part = dateStr.split('T')[0];
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(part);
  if (!m) {
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(y, mo - 1, day);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function isSameCalendarMonth(d: Date, ref: Date = new Date()): boolean {
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}
