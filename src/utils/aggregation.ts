import type { OrderRecord, DealerStat, SummaryStats } from '../types';

export function computeSummary(records: OrderRecord[]): SummaryStats {
  const totalCount = records.length;
  const totalAmount = records.reduce((sum, r) => sum + r.amount, 0);
  const averageAmount = totalCount === 0 ? 0 : Math.round(totalAmount / totalCount);
  return { totalCount, totalAmount, averageAmount };
}

export function aggregateByDealer(records: OrderRecord[]): DealerStat[] {
  const map = new Map<string, { count: number; totalAmount: number }>();

  for (const r of records) {
    const existing = map.get(r.dealer);
    if (existing) {
      existing.count += 1;
      existing.totalAmount += r.amount;
    } else {
      map.set(r.dealer, { count: 1, totalAmount: r.amount });
    }
  }

  const result: DealerStat[] = [];
  for (const [name, { count, totalAmount }] of map) {
    result.push({
      name,
      count,
      totalAmount,
      averageAmount: Math.round(totalAmount / count),
    });
  }

  result.sort((a, b) => b.totalAmount - a.totalAmount);
  return result;
}

export function topN(dealers: DealerStat[], n: number): DealerStat[] {
  return dealers.slice(0, n);
}

export interface WeekStat {
  week: string;       // "YYYY-WW"
  count: number;
  totalAmount: number;
}

export interface RegionStat {
  city: string;       // 시군구
  province: string;   // 시도
  count: number;
  totalAmount: number;
}

/** ISO 주차 계산: 월요일 기준, YYYY-WW 반환 */
function getISOWeek(date: Date): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  // 목요일 기준 ISO 주차
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const weekNum = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
  const year = d.getFullYear();
  return `${year}-${String(weekNum).padStart(2, '0')}`;
}

export function aggregateByWeek(records: OrderRecord[]): WeekStat[] {
  const map = new Map<string, { count: number; totalAmount: number }>();
  for (const r of records) {
    const week = getISOWeek(r.orderDate);
    const existing = map.get(week);
    if (existing) { existing.count += 1; existing.totalAmount += r.amount; }
    else map.set(week, { count: 1, totalAmount: r.amount });
  }
  return Array.from(map.entries())
    .map(([week, { count, totalAmount }]) => ({ week, count, totalAmount }))
    .sort((a, b) => a.week.localeCompare(b.week));
}

export function aggregateByRegion(records: OrderRecord[]): RegionStat[] {
  const map = new Map<string, { province: string; count: number; totalAmount: number }>();
  for (const r of records) {
    if (!r.city) continue;
    const key = r.city;
    const existing = map.get(key);
    if (existing) { existing.count += 1; existing.totalAmount += r.amount; }
    else map.set(key, { province: r.province, count: 1, totalAmount: r.amount });
  }
  return Array.from(map.entries())
    .map(([city, { province, count, totalAmount }]) => ({ city, province, count, totalAmount }))
    .sort((a, b) => b.totalAmount - a.totalAmount);
}
