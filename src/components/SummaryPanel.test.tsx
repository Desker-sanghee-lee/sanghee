import { render, screen } from '@testing-library/react';
import SummaryPanel from './SummaryPanel';

describe('SummaryPanel', () => {
  // 요구사항 3.4, 6.2: 0건 상태에서 모두 0 표시
  it('0건 상태에서 모든 지표를 0으로 표시한다', () => {
    render(<SummaryPanel stats={{ totalCount: 0, totalAmount: 0, averageAmount: 0 }} />);
    expect(screen.getByText('총 수주건수')).toBeInTheDocument();
    expect(screen.getByText('0 건')).toBeInTheDocument();
    expect(screen.getAllByText('0 원')).toHaveLength(2);
  });

  // 요구사항 3.1: 총 수주건수 표시
  it('총 수주건수를 표시한다', () => {
    render(<SummaryPanel stats={{ totalCount: 42, totalAmount: 1000000, averageAmount: 23810 }} />);
    expect(screen.getByText('42 건')).toBeInTheDocument();
  });

  // 요구사항 3.2: 총 수주금액 표시 (음수 포함)
  it('음수 총 수주금액을 toLocaleString 포맷으로 표시한다', () => {
    render(<SummaryPanel stats={{ totalCount: 3, totalAmount: -500000, averageAmount: -166667 }} />);
    expect(screen.getByText('-500,000 원')).toBeInTheDocument();
  });

  // 요구사항 3.3: 평균 수주금액 표시
  it('평균 수주금액을 toLocaleString 포맷으로 표시한다', () => {
    render(<SummaryPanel stats={{ totalCount: 2, totalAmount: 3000000, averageAmount: 1500000 }} />);
    expect(screen.getByText('1,500,000 원')).toBeInTheDocument();
  });

  // 요구사항 3.2: 큰 금액 숫자 포맷
  it('큰 금액을 천 단위 구분자로 표시한다', () => {
    render(<SummaryPanel stats={{ totalCount: 1, totalAmount: 123456789, averageAmount: 50000 }} />);
    expect(screen.getByText('123,456,789 원')).toBeInTheDocument();
  });
});
