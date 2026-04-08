import type { DealerStat } from '../types';

interface DealerRankingProps {
  dealers: DealerStat[];
}

function numClass(i: number) {
  if (i === 0) return 'ranking-num top1';
  if (i === 1) return 'ranking-num top2';
  if (i === 2) return 'ranking-num top3';
  return 'ranking-num rest';
}

export default function DealerRanking({ dealers }: DealerRankingProps) {
  if (dealers.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <span className="card-title">대리점 랭킹</span>
          <span className="card-badge">TOP 10</span>
        </div>
        <p className="no-data">데이터 없음</p>
      </div>
    );
  }

  const max = dealers[0]?.totalAmount || 1;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <span className="card-title">대리점 랭킹</span>
        <span className="card-badge">TOP 10</span>
      </div>
      <div className="ranking-list" style={{ flex: 1, overflowY: 'auto' }}>
        {dealers.map((dealer, i) => (
          <div className="ranking-item" key={dealer.name}>
            <span className={numClass(i)}>{i + 1}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ranking-name">{dealer.name}</span>
                <span className="ranking-amount">{dealer.totalAmount.toLocaleString()}원</span>
              </div>
              <div className="ranking-bar-wrap">
                <div
                  className="ranking-bar"
                  style={{ width: `${Math.max(0, (dealer.totalAmount / max) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
