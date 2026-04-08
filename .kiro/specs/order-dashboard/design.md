# 설계 문서: 수주 현황 대시보드

## 개요

수주 현황 대시보드는 CSV 파일로 업로드된 수주 데이터를 시각화하는 React + TypeScript 단일 페이지 애플리케이션이다.
별도의 백엔드 서버 없이 브라우저 메모리에서 데이터를 처리하며, CSV 파싱 → 상태 저장 → 필터링 → 집계 → 렌더링의 단방향 데이터 흐름을 따른다.

### 핵심 설계 원칙

- **순수 클라이언트 사이드**: 서버 없이 브라우저에서 모든 처리 수행
- **단방향 데이터 흐름**: CSV 업로드 → 파싱 → 저장 → 필터 → 집계 → UI
- **음수 금액 포함 집계**: 취소/반품 레코드(음수 수주금액)를 유효 데이터로 처리하여 실질 수주금액 반영
- **관심사 분리**: 파싱 로직, 집계 로직, UI 컴포넌트를 명확히 분리

---

## 아키텍처

```mermaid
graph TD
    A[사용자] -->|CSV 파일 선택| B[CSVUploader]
    B -->|파싱 결과: OrderRecord[]| C[useOrderStore]
    C -->|전체 레코드| D[DateFilter]
    D -->|필터링된 레코드| E[집계 유틸리티]
    E -->|SummaryStats| F[SummaryPanel]
    E -->|DealerStat[]| G[DealerRanking]
    E -->|DealerStat[]| H[DealerTable]
```

### 컴포넌트 계층

```
App
├── CSVUploader
├── DateFilter
├── SummaryPanel
├── DealerRanking
└── DealerTable
```

상태는 `useOrderStore` 커스텀 훅(React Context + useReducer)으로 관리하며, 모든 하위 컴포넌트는 이 훅을 통해 데이터에 접근한다.

---

## 컴포넌트 및 인터페이스

### CSVUploader

CSV 파일을 선택하고 파싱하여 `OrderRecord[]`를 반환하는 컴포넌트.

```typescript
interface CSVUploaderProps {
  onUpload: (records: OrderRecord[]) => void;
  onError: (message: string) => void;
}
```

**동작:**
1. `<input type="file" accept=".csv">` UI 제공
2. 파일 선택 시 `parseCSV()` 호출
3. 필수 컬럼 검증 → 오류 시 `onError` 호출
4. 행별 파싱: 날짜/금액 변환 실패 행은 건너뜀
5. 성공 시 `onUpload` 호출

### DateFilter

날짜 범위를 선택하고 필터링된 레코드를 제공하는 컴포넌트.

```typescript
interface DateFilterProps {
  records: OrderRecord[];
  onChange: (filtered: OrderRecord[], range: DateRange) => void;
  disabled: boolean;
}

interface DateRange {
  start: Date;
  end: Date;
}
```

**동작:**
1. 시작일/종료일 `<input type="date">` UI 제공
2. 새 데이터 업로드 시 전체 기간으로 자동 초기화
3. 시작일 > 종료일이면 오류 메시지 표시
4. 데이터 없으면 `disabled` 상태

### SummaryPanel

필터링된 데이터의 핵심 지표를 표시하는 컴포넌트.

```typescript
interface SummaryPanelProps {
  stats: SummaryStats;
}

interface SummaryStats {
  totalCount: number;      // 총 수주건수 (취소/반품 포함)
  totalAmount: number;     // 총 수주금액 (음수 포함 합산)
  averageAmount: number;   // 평균 수주금액 (반올림)
}
```

### DealerRanking

수주금액 기준 상위 10개 대리점을 표시하는 컴포넌트.

```typescript
interface DealerRankingProps {
  dealers: DealerStat[];  // 이미 정렬된 상위 10개
}

interface DealerStat {
  name: string;           // 실적대리점
  count: number;          // 수주건수
  totalAmount: number;    // 수주금액 합계 (음수 포함)
  averageAmount: number;  // 평균 수주금액
}
```

### DealerTable

전체 대리점 수주 현황을 정렬 가능한 테이블로 표시하는 컴포넌트.

```typescript
interface DealerTableProps {
  dealers: DealerStat[];
}

type SortKey = 'name' | 'count' | 'totalAmount' | 'averageAmount';
type SortDirection = 'asc' | 'desc';
```

**동작:**
- 기본 정렬: `totalAmount` 내림차순
- 컬럼 헤더 클릭 시 오름차순/내림차순 토글

### useOrderStore (커스텀 훅)

전역 상태 관리 훅.

```typescript
interface OrderState {
  allRecords: OrderRecord[];
  filteredRecords: OrderRecord[];
  dateRange: DateRange | null;
  hasData: boolean;
}

type OrderAction =
  | { type: 'LOAD_RECORDS'; payload: OrderRecord[] }
  | { type: 'SET_FILTER'; payload: { filtered: OrderRecord[]; range: DateRange } };

function useOrderStore(): {
  state: OrderState;
  dispatch: React.Dispatch<OrderAction>;
}
```

---

## 데이터 모델

### OrderRecord

CSV 한 행에 대응하는 수주 레코드.

```typescript
interface OrderRecord {
  company: string;        // 회사
  brand: string;          // 브랜드
  dealer: string;         // 실적대리점
  orderNumber: string;    // 수주번호
  amount: number;         // 수주금액 (음수 가능)
  orderDate: Date;        // 주문일자 (파싱된 Date 객체)
  province: string;       // 시도
  city: string;           // 시군구 (빈 문자열 허용)
}
```

### CSV 파싱 규칙

| CSV 컬럼 | 필드 | 처리 규칙 |
|---------|------|---------|
| 회사 | company | 문자열 그대로 |
| 브랜드 | brand | 문자열 그대로 |
| 실적대리점 | dealer | 필수. 빈 값이면 행 건너뜀 |
| 수주번호 | orderNumber | 문자열 그대로 |
| 수주금액 | amount | 필수. `parseFloat` 실패 시 행 건너뜀. 음수 허용 |
| 주문일자 | orderDate | 필수. `YYYY-MM-DD HH:mm:ss.SSS` 파싱 실패 시 행 건너뜀 |
| 시도 | province | 문자열 그대로 |
| 시군구 | city | 빈 값 허용 |

### 집계 유틸리티 함수

```typescript
// 핵심 지표 계산
function computeSummary(records: OrderRecord[]): SummaryStats

// 대리점별 집계 (정렬 포함)
function aggregateByDealer(records: OrderRecord[]): DealerStat[]

// 상위 N개 추출
function topN(dealers: DealerStat[], n: number): DealerStat[]
```

**집계 공식:**
- `totalCount` = `records.length` (음수 금액 레코드 포함)
- `totalAmount` = `records.reduce((sum, r) => sum + r.amount, 0)`
- `averageAmount` = `totalCount === 0 ? 0 : Math.round(totalAmount / totalCount)`

---

## 정확성 속성 (Correctness Properties)

*속성(Property)이란 시스템의 모든 유효한 실행에서 참이어야 하는 특성 또는 동작이다. 즉, 시스템이 무엇을 해야 하는지에 대한 형식적 명세다. 속성은 사람이 읽을 수 있는 명세와 기계가 검증할 수 있는 정확성 보장 사이의 다리 역할을 한다.*

### 속성 1: 집계 건수 불변성

*임의의* 수주 레코드 목록에 대해, `computeSummary`가 반환하는 `totalCount`는 항상 입력 레코드 수와 동일해야 한다. (음수 금액 레코드 포함)

**검증 대상: 요구사항 1-1.2, 3.1**

### 속성 2: 집계 금액 합산 정확성

*임의의* 수주 레코드 목록(음수 금액 포함)에 대해, `computeSummary`가 반환하는 `totalAmount`는 모든 레코드의 `amount` 합계와 동일해야 한다.

**검증 대상: 요구사항 1-1.2, 3.2**

### 속성 3: 평균 금액 정의 일관성

*임의의* 비어있지 않은 수주 레코드 목록에 대해, `computeSummary`가 반환하는 `averageAmount`는 `Math.round(totalAmount / totalCount)`와 동일해야 한다.

**검증 대상: 요구사항 3.3**

### 속성 4: 대리점 집계 금액 보존

*임의의* 수주 레코드 목록에 대해, `aggregateByDealer`가 반환하는 모든 `DealerStat`의 `totalAmount` 합계는 전체 레코드의 `amount` 합계와 동일해야 한다. (분배 법칙)

**검증 대상: 요구사항 1-1.3, 1-1.4, 4.1, 5.1**

### 속성 5: 대리점 집계 건수 보존

*임의의* 수주 레코드 목록에 대해, `aggregateByDealer`가 반환하는 모든 `DealerStat`의 `count` 합계는 전체 레코드 수와 동일해야 한다.

**검증 대상: 요구사항 5.1**

### 속성 6: 날짜 필터 범위 포함성

*임의의* 날짜 범위 `[start, end]`와 수주 레코드 목록에 대해, 필터링된 결과의 모든 레코드는 `start <= orderDate <= end` 조건을 만족해야 한다.

**검증 대상: 요구사항 2.2, 2.3**

### 속성 7: CSV 파싱 라운드트립 (유효 행)

*임의의* 유효한 `OrderRecord` 목록을 CSV 형식으로 직렬화한 후 다시 파싱하면, 원본과 동일한 레코드 목록이 반환되어야 한다.

**검증 대상: 요구사항 1.2**

### 속성 8: 랭킹 정렬 단조성

*임의의* 수주 레코드 목록에 대해, `topN(aggregateByDealer(records), 10)`의 결과는 `totalAmount` 기준 내림차순으로 정렬되어야 한다.

**검증 대상: 요구사항 4.1**

---

## 오류 처리

| 상황 | 처리 방식 |
|------|---------|
| 필수 컬럼 누락 | 파일 전체 거부, 오류 메시지 표시 |
| 날짜 파싱 실패 행 | 해당 행 건너뜀, 나머지 처리 계속 |
| 금액 파싱 실패 행 | 해당 행 건너뜀, 나머지 처리 계속 |
| 시작일 > 종료일 | 필터 적용 안 함, 인라인 오류 메시지 표시 |
| 데이터 0건 | 각 컴포넌트에서 "데이터 없음" 메시지 표시 |
| 빈 CSV 파일 | 오류 메시지 표시 |

오류 메시지는 컴포넌트 내부 `useState`로 관리하며, 전역 에러 바운더리는 사용하지 않는다.

---

## 테스트 전략

### 단위 테스트 (Vitest)

집계 유틸리티 함수와 CSV 파서에 집중한다.

- `computeSummary`: 빈 배열, 음수 포함 배열, 단일 레코드
- `aggregateByDealer`: 동일 대리점 여러 레코드, 음수 금액 포함
- `parseCSV`: 필수 컬럼 누락, 날짜 파싱 실패 행 건너뜀, 금액 파싱 실패 행 건너뜀, 음수 금액 허용, 시군구 빈 값 허용
- `DateFilter` 필터링 로직: 경계값(시작일 당일, 종료일 당일 포함)

### 속성 기반 테스트 (fast-check + Vitest)

라이브러리: **fast-check** (TypeScript 네이티브 지원, Vitest 통합 용이)
최소 반복 횟수: **100회**

각 테스트는 설계 문서의 속성을 참조하는 주석을 포함한다.

```typescript
// Feature: order-dashboard, Property 1: 집계 건수 불변성
it.prop([fc.array(orderRecordArbitrary)])('totalCount equals record length', (records) => {
  const stats = computeSummary(records);
  expect(stats.totalCount).toBe(records.length);
});
```

**속성별 테스트 매핑:**

| 속성 | 테스트 대상 | 생성기 |
|------|-----------|--------|
| 속성 1 | `computeSummary.totalCount` | `fc.array(orderRecordArb)` |
| 속성 2 | `computeSummary.totalAmount` | `fc.array(orderRecordArb)` (음수 포함) |
| 속성 3 | `computeSummary.averageAmount` | `fc.array(orderRecordArb, { minLength: 1 })` |
| 속성 4 | `aggregateByDealer` 금액 합계 | `fc.array(orderRecordArb)` |
| 속성 5 | `aggregateByDealer` 건수 합계 | `fc.array(orderRecordArb)` |
| 속성 6 | 날짜 필터 결과 | `fc.array(orderRecordArb)` + `fc.date()` 범위 |
| 속성 7 | CSV 파싱 라운드트립 | `fc.array(orderRecordArb, { minLength: 1 })` |
| 속성 8 | 랭킹 정렬 순서 | `fc.array(orderRecordArb)` |

### 컴포넌트 테스트 (React Testing Library)

- `CSVUploader`: 파일 선택 이벤트, 오류 메시지 렌더링
- `SummaryPanel`: 0건 상태, 음수 포함 금액 표시
- `DealerTable`: 컬럼 헤더 클릭 정렬 전환
- `DateFilter`: 비활성화 상태, 유효하지 않은 기간 메시지
