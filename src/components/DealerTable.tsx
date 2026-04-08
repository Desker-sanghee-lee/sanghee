import { useState } from 'react';
import type { DealerStat } from '../types';

interface DealerTableProps {
  dealers: DealerStat[];
}

type SortKey = 'name' | 'count' | 'totalAmount' | 'averageAmount';
type SortDirection = 'asc' | 'desc';

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'name', label: '대리점명' },
  { key: 'count', label: '수주건수' },
  { key: 'totalAmount', label: '수주금액 합계' },
  { key: 'averageAmount', label: '평균 수주금액' },
];

export default function DealerTable({ dealers }: DealerTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('totalAmount');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const sorted = [...dealers].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    if (typeof av === 'string' && typeof bv === 'string')
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
  });

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <span className="card-title">대리점별 수주 현황</span>
        <span className="card-badge">{dealers.length}개 대리점</span>
      </div>
      <div className="table-wrap" style={{ flex: 1, overflowY: 'auto' }}>
        {dealers.length === 0 ? (
          <p className="no-data">데이터 없음</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ width: 40, textAlign: 'center' }}>#</th>
                {COLUMNS.map(({ key, label }) => (
                  <th
                    key={key}
                    className={sortKey === key ? 'active' : ''}
                    onClick={() => handleSort(key)}
                  >
                    {label}
                    <span className="sort-icon">
                      {sortKey === key ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((dealer, i) => (
                <tr key={dealer.name}>
                  <td style={{ textAlign: 'center', color: '#8b8fa8', fontSize: 12 }}>{i + 1}</td>
                  <td>{dealer.name}</td>
                  <td className="num">{dealer.count.toLocaleString()}</td>
                  <td className={`amount${dealer.totalAmount < 0 ? ' negative' : ''}`}>
                    {dealer.totalAmount.toLocaleString()}원
                  </td>
                  <td className={`amount${dealer.averageAmount < 0 ? ' negative' : ''}`}>
                    {dealer.averageAmount.toLocaleString()}원
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
