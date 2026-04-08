# 구현 계획: 수주 현황 대시보드

## 개요

CSV 업로드 → 파싱 → 상태 저장 → 필터링 → 집계 → UI 렌더링의 단방향 흐름으로 구현한다.
핵심 로직(파싱, 집계)을 먼저 구현하고 속성 기반 테스트로 검증한 뒤, UI 컴포넌트를 조립한다.

## 태스크

- [x] 1. 프로젝트 기반 구조 설정
  - `src/types/index.ts`에 `OrderRecord`, `DealerStat`, `SummaryStats`, `DateRange` 인터페이스 정의
  - `src/utils/`, `src/hooks/`, `src/components/` 디렉터리 구조 생성
  - Vitest + fast-check + React Testing Library 의존성이 `package.json`에 포함되어 있는지 확인하고 누락 시 추가
  - _요구사항: 1, 2, 3, 4, 5_

- [x] 2. CSV 파싱 유틸리티 구현
  - [x] 2.1 `src/utils/csvParser.ts` 구현
    - `parseCSV(text: string): OrderRecord[]` 함수 작성
    - 필수 컬럼(실적대리점, 수주금액, 주문일자) 누락 시 오류 throw
    - `YYYY-MM-DD HH:mm:ss.SSS` 날짜 파싱 실패 행 건너뜀
    - `parseFloat` 실패 행 건너뜀, 음수 금액 허용, 시군구 빈 값 허용
    - _요구사항: 1.2, 1.4, 1.5, 1.6, 1.7, 1.8_

  - [ ]* 2.2 `csvParser` 단위 테스트 작성
    - 필수 컬럼 누락 오류, 날짜 파싱 실패 행 건너뜀, 금액 파싱 실패 행 건너뜀
    - 음수 금액 허용, 시군구 빈 값 허용 케이스
    - _요구사항: 1.4, 1.5, 1.6, 1.7, 1.8_

  - [ ]* 2.3 속성 테스트: CSV 파싱 라운드트립 (속성 7)
    - **속성 7: CSV 파싱 라운드트립 (유효 행)**
    - 유효한 `OrderRecord[]`를 CSV로 직렬화 후 재파싱하면 원본과 동일해야 함
    - **검증 대상: 요구사항 1.2**

- [x] 3. 집계 유틸리티 구현
  - [x] 3.1 `src/utils/aggregation.ts` 구현
    - `computeSummary(records: OrderRecord[]): SummaryStats` 작성
    - `aggregateByDealer(records: OrderRecord[]): DealerStat[]` 작성 (totalAmount 내림차순 정렬 포함)
    - `topN(dealers: DealerStat[], n: number): DealerStat[]` 작성
    - 집계 공식: `totalCount = records.length`, `totalAmount = sum(amount)`, `averageAmount = Math.round(totalAmount / totalCount)`
    - _요구사항: 3.1, 3.2, 3.3, 3.4, 4.1, 5.1, 5.2, 1-1.2, 1-1.3, 1-1.4_

  - [ ]* 3.2 `aggregation` 단위 테스트 작성
    - `computeSummary`: 빈 배열(0건), 음수 포함 배열, 단일 레코드
    - `aggregateByDealer`: 동일 대리점 여러 레코드, 음수 금액 포함
    - _요구사항: 3.1, 3.2, 3.3, 3.4, 4.1, 5.1_

  - [ ]* 3.3 속성 테스트: 집계 건수 불변성 (속성 1)
    - **속성 1: 집계 건수 불변성**
    - `computeSummary(records).totalCount === records.length` (음수 포함)
    - **검증 대상: 요구사항 1-1.2, 3.1**

  - [ ]* 3.4 속성 테스트: 집계 금액 합산 정확성 (속성 2)
    - **속성 2: 집계 금액 합산 정확성**
    - `computeSummary(records).totalAmount === records.reduce((s, r) => s + r.amount, 0)`
    - **검증 대상: 요구사항 1-1.2, 3.2**

  - [ ]* 3.5 속성 테스트: 평균 금액 정의 일관성 (속성 3)
    - **속성 3: 평균 금액 정의 일관성**
    - 비어있지 않은 배열에서 `averageAmount === Math.round(totalAmount / totalCount)`
    - **검증 대상: 요구사항 3.3**

  - [ ]* 3.6 속성 테스트: 대리점 집계 금액 보존 (속성 4)
    - **속성 4: 대리점 집계 금액 보존**
    - `aggregateByDealer(records)`의 모든 `totalAmount` 합계 === 전체 `amount` 합계
    - **검증 대상: 요구사항 1-1.3, 1-1.4, 4.1, 5.1**

  - [ ]* 3.7 속성 테스트: 대리점 집계 건수 보존 (속성 5)
    - **속성 5: 대리점 집계 건수 보존**
    - `aggregateByDealer(records)`의 모든 `count` 합계 === `records.length`
    - **검증 대상: 요구사항 5.1**

  - [ ]* 3.8 속성 테스트: 랭킹 정렬 단조성 (속성 8)
    - **속성 8: 랭킹 정렬 단조성**
    - `topN(aggregateByDealer(records), 10)` 결과가 `totalAmount` 기준 내림차순 정렬되어야 함
    - **검증 대상: 요구사항 4.1**

- [x] 4. 날짜 필터 로직 구현
  - [x] 4.1 `src/utils/dateFilter.ts` 구현
    - `filterByDateRange(records: OrderRecord[], range: DateRange): OrderRecord[]` 작성
    - `start <= orderDate <= end` 경계값 포함 필터링
    - _요구사항: 2.2, 2.3_

  - [ ]* 4.2 `dateFilter` 단위 테스트 작성
    - 경계값(시작일 당일, 종료일 당일) 포함 케이스
    - _요구사항: 2.2, 2.3_

  - [ ]* 4.3 속성 테스트: 날짜 필터 범위 포함성 (속성 6)
    - **속성 6: 날짜 필터 범위 포함성**
    - 필터링된 모든 레코드의 `orderDate`가 `[start, end]` 범위 내에 있어야 함
    - **검증 대상: 요구사항 2.2, 2.3**

- [x] 5. 체크포인트 - 유틸리티 테스트 통과 확인
  - 모든 테스트가 통과하는지 확인하고, 문제가 있으면 사용자에게 질문한다.

- [x] 6. 전역 상태 관리 훅 구현
  - [x] 6.1 `src/hooks/useOrderStore.ts` 구현
    - `OrderState`, `OrderAction` 타입 정의
    - `LOAD_RECORDS` 액션: 전체 레코드 교체 및 날짜 범위 전체 기간으로 초기화
    - `SET_FILTER` 액션: 필터링된 레코드와 날짜 범위 업데이트
    - React Context + useReducer 기반 구현
    - _요구사항: 1.3, 1.9, 2.2_

- [x] 7. UI 컴포넌트 구현
  - [x] 7.1 `src/components/CSVUploader.tsx` 구현
    - `<input type="file" accept=".csv">` UI
    - 파일 선택 시 `parseCSV` 호출, 성공 시 `onUpload`, 실패 시 `onError` 호출
    - 오류 메시지 인라인 표시
    - _요구사항: 1.1, 1.2, 1.4_

  - [ ]* 7.2 `CSVUploader` 컴포넌트 테스트 작성
    - 파일 선택 이벤트, 오류 메시지 렌더링
    - _요구사항: 1.1, 1.4_

  - [x] 7.3 `src/components/DateFilter.tsx` 구현
    - 시작일/종료일 `<input type="date">` UI
    - 시작일 > 종료일 시 오류 메시지 표시
    - 데이터 없을 때 `disabled` 상태
    - 변경 시 `filterByDateRange` 호출 후 `onChange` 전달
    - _요구사항: 2.1, 2.4, 2.5_

  - [ ]* 7.4 `DateFilter` 컴포넌트 테스트 작성
    - 비활성화 상태, 유효하지 않은 기간 오류 메시지
    - _요구사항: 2.4, 2.5_

  - [x] 7.5 `src/components/SummaryPanel.tsx` 구현
    - `totalCount`, `totalAmount`, `averageAmount` 표시
    - 0건 상태에서 모두 0 표시
    - _요구사항: 3.1, 3.2, 3.3, 3.4, 6.2_

  - [ ]* 7.6 `SummaryPanel` 컴포넌트 테스트 작성
    - 0건 상태, 음수 포함 금액 표시
    - _요구사항: 3.4, 6.2_

  - [x] 7.7 `src/components/DealerRanking.tsx` 구현
    - 상위 10개 대리점 순위, 대리점명, 수주금액 합계 표시
    - 0건 시 "데이터 없음" 메시지 표시
    - _요구사항: 4.2, 4.3, 4.5, 6.3_

  - [x] 7.8 `src/components/DealerTable.tsx` 구현
    - 대리점명, 수주건수, 수주금액 합계, 평균 수주금액 컬럼
    - 기본 정렬: `totalAmount` 내림차순
    - 컬럼 헤더 클릭 시 오름차순/내림차순 토글
    - 0건 시 "데이터 없음" 메시지 표시
    - _요구사항: 5.1, 5.2, 5.3, 5.5, 6.4_

  - [ ]* 7.9 `DealerTable` 컴포넌트 테스트 작성
    - 컬럼 헤더 클릭 정렬 전환
    - _요구사항: 5.3_

- [x] 8. App 컴포넌트 조립 및 연결
  - [x] 8.1 `src/App.tsx` 구현
    - `useOrderStore`로 전역 상태 연결
    - `CSVUploader` → `LOAD_RECORDS` 디스패치
    - `DateFilter` → `SET_FILTER` 디스패치
    - `computeSummary`, `aggregateByDealer`, `topN`으로 집계 후 각 컴포넌트에 props 전달
    - 데이터 없을 때 업로드 안내 메시지 표시
    - _요구사항: 2.3, 6.1_

- [x] 9. 최종 체크포인트 - 전체 테스트 통과 확인
  - 모든 테스트가 통과하는지 확인하고, 문제가 있으면 사용자에게 질문한다.

## 참고

- `*` 표시 태스크는 선택 사항으로 MVP 구현 시 건너뛸 수 있음
- 각 태스크는 특정 요구사항을 참조하여 추적 가능성 확보
- 속성 기반 테스트는 fast-check의 `fc.` 생성기를 활용하며 최소 100회 반복
- 컴포넌트 내부 오류 메시지는 전역 에러 바운더리 없이 `useState`로 관리
