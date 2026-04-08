import { OrderRecord } from '../types';

const REQUIRED_COLUMNS = ['실적대리점', '수주금액', '주문일자'] as const;

const COLUMN_MAP = {
  company: '회사',
  brand: '브랜드',
  dealer: '실적대리점',
  orderNumber: '수주번호',
  amount: '수주금액',
  orderDate: '주문일자',
  province: '시도',
  city: '시군구',
} as const;

/**
 * 날짜 문자열을 Date 객체로 파싱한다.
 * 지원 형식: YYYY-MM-DD HH:mm:ss.SSS
 */
function parseDate(value: string): Date | null {
  // YYYY-MM-DD HH:mm:ss.SSS
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})\.(\d{3})$/
  );
  if (!match) return null;

  const [, year, month, day, hour, minute, second, ms] = match;
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
    Number(ms)
  );

  // 유효한 날짜인지 확인
  if (isNaN(date.getTime())) return null;
  return date;
}

/**
 * CSV 텍스트를 파싱하여 OrderRecord 배열로 반환한다.
 * - 필수 컬럼(실적대리점, 수주금액, 주문일자) 누락 시 Error throw
 * - 날짜/금액 파싱 실패 행, 실적대리점 빈 값 행은 건너뜀
 * - 시군구 빈 값은 허용
 */
export function parseCSV(text: string): OrderRecord[] {
  const lines = text.split(/\r?\n/);

  // 빈 줄 제거 후 헤더 추출
  const nonEmptyLines = lines.filter((line) => line.trim() !== '');
  if (nonEmptyLines.length === 0) return [];

  const headers = nonEmptyLines[0].split(',').map((h) => h.trim());

  // 필수 컬럼 존재 여부 검증
  for (const required of REQUIRED_COLUMNS) {
    if (!headers.includes(required)) {
      throw new Error(`필수 컬럼이 누락되었습니다: ${required}`);
    }
  }

  // 컬럼 인덱스 매핑
  const idx = (colName: string): number => headers.indexOf(colName);

  const companyIdx = idx(COLUMN_MAP.company);
  const brandIdx = idx(COLUMN_MAP.brand);
  const dealerIdx = idx(COLUMN_MAP.dealer);
  const orderNumberIdx = idx(COLUMN_MAP.orderNumber);
  const amountIdx = idx(COLUMN_MAP.amount);
  const orderDateIdx = idx(COLUMN_MAP.orderDate);
  const provinceIdx = idx(COLUMN_MAP.province);
  const cityIdx = idx(COLUMN_MAP.city);

  const records: OrderRecord[] = [];

  for (let i = 1; i < nonEmptyLines.length; i++) {
    const cols = nonEmptyLines[i].split(',').map((c) => c.trim());

    // 실적대리점 필수 (빈 값이면 건너뜀)
    const dealer = dealerIdx >= 0 ? (cols[dealerIdx] ?? '') : '';
    if (!dealer) continue;

    // 수주금액 파싱 (NaN이면 건너뜀, 음수 허용)
    const amountRaw = amountIdx >= 0 ? (cols[amountIdx] ?? '') : '';
    const amount = parseFloat(amountRaw);
    if (isNaN(amount)) continue;

    // 주문일자 파싱 (실패 시 건너뜀)
    const orderDateRaw = orderDateIdx >= 0 ? (cols[orderDateIdx] ?? '') : '';
    const orderDate = parseDate(orderDateRaw);
    if (!orderDate) continue;

    records.push({
      company: companyIdx >= 0 ? (cols[companyIdx] ?? '') : '',
      brand: brandIdx >= 0 ? (cols[brandIdx] ?? '') : '',
      dealer,
      orderNumber: orderNumberIdx >= 0 ? (cols[orderNumberIdx] ?? '') : '',
      amount,
      orderDate,
      province: provinceIdx >= 0 ? (cols[provinceIdx] ?? '') : '',
      city: cityIdx >= 0 ? (cols[cityIdx] ?? '') : '',
    });
  }

  return records;
}
