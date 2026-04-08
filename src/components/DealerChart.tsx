import {
  ComposedChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { DealerStat } from '../types';

interface DealerChartProps {
  dealers: DealerStat[]; // 이미 상위 10개
}

const formatAmount = (v: number) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}K` : String(v);

export default function DealerChart({ dealers }: DealerChartProps) {
  if (dealers.length === 0) {
    return (
      <div className="card">
        <div className="card-header"><span className="card-title">대리점별 수주 비교</span></div>
        <p className="no-data">데이터 없음</p>
      </div>
    );
  }

  const data = dealers.map((d) => ({
    name: d.name,
    수주건수: d.count,
    수주금액: d.totalAmount,
  }));

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">대리점별 수주 비교</span>
        <span className="card-badge">TOP 10</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 8, right: 24, left: 8, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#8b8fa8' }}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: '#8b8fa8' }}
            tickFormatter={(v) => String(v)}
            label={{ value: '건수', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#8b8fa8' }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: '#8b8fa8' }}
            tickFormatter={formatAmount}
            label={{ value: '금액', angle: 90, position: 'insideRight', fontSize: 11, fill: '#8b8fa8' }}
          />
          <Tooltip
            formatter={(value: number, name: string) =>
              name === '수주금액' ? [`${value.toLocaleString()}원`, name] : [`${value}건`, name]
            }
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar yAxisId="left" dataKey="수주건수" fill="#93c5fd" radius={[4, 4, 0, 0]} maxBarSize={32} />
          <Bar yAxisId="right" dataKey="수주금액" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={32} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
