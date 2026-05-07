
export function calendarMonthToISODateRange(ym: string): { startDate: string; endDate: string } {
  const trimmed = ym.trim();
  const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid month (expected YYYY-MM): ${ym}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    throw new Error(`Invalid month (expected YYYY-MM): ${ym}`);
  }
  const mm = String(month).padStart(2, '0');
  const startDate = `${year}-${mm}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${mm}-${String(lastDay).padStart(2, '0')}`;
  return { startDate, endDate };
}


export function calendarMonthToHalfOpenRange(ym: string): { startDate: string; nextMonthStart: string } {
  const { startDate } = calendarMonthToISODateRange(ym);
  const trimmed = ym.trim();
  const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid month (expected YYYY-MM): ${ym}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  const nextMonthStart = `${next.y}-${String(next.m).padStart(2, '0')}-01`;
  return { startDate, nextMonthStart };
}
