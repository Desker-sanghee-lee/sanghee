import type { OrderRecord } from '../types';

const API_BASE = 'http://localhost:3001';

export interface FetchOrdersResult {
  records: OrderRecord[];
  error?: string;
}

/** YYYY-MM-DD 형식 날짜 문자열을 로컬 Date로 변환 */
function parseDate(value: unknown): Date | null {
  if (!value) return null;
  const str = String(value);
  // "2026-01-01 00:33:06.390" 또는 "2026-01-01T00:33:06.390Z" 등
  const d = new Date(str.replace(' ', 'T'));
  return isNaN(d.getTime()) ? null : d;
}

export async function fetchOrders(start: string, end: string): Promise<FetchOrdersResult> {
  try {
    const res = await fetch(`${API_BASE}/api/orders?start=${start}&end=${end}`);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { records: [], error: body.error ?? `서버 오류 (${res.status})` };
    }
    const body = await res.json();
    const rows: Record<string, unknown>[] = body.data ?? [];

    const records: OrderRecord[] = [];
    for (const row of rows) {
      const orderDate = parseDate(row['주문일자']);
      const amount = parseFloat(String(row['수주금액'] ?? ''));
      const dealer = String(row['실적대리점'] ?? '').trim();
      if (!orderDate || isNaN(amount) || !dealer) continue;

      records.push({
        company: String(row['회사'] ?? ''),
        brand: String(row['브랜드'] ?? ''),
        dealer,
        orderNumber: String(row['수주번호'] ?? ''),
        amount,
        orderDate,
        province: String(row['시도'] ?? ''),
        city: String(row['시군구'] ?? ''),
      });
    }
    return { records };
  } catch (err) {
    return { records: [], error: `API 연결 실패: ${(err as Error).message}` };
  }
}
