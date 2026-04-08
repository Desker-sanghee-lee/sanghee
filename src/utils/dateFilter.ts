import type { OrderRecord, DateRange } from '../types';

/**
 * 날짜 범위로 수주 레코드를 필터링한다.
 * start <= orderDate <= end (경계값 포함)
 */
export function filterByDateRange(records: OrderRecord[], range: DateRange): OrderRecord[] {
  return records.filter(
    (record) => record.orderDate >= range.start && record.orderDate <= range.end
  );
}
