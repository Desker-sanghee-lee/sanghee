import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { WeekStat } from '../utils/aggregation';

interface TrendChartProps {
  weeks: WeekStat[];
}

const formatAmount = (v: number) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}K` : String(v);

export default function TrendChart({ weeks }: TrendChartProps) {
  if (weeks.length === 0) {
    return (
      <div className="card">
        <div className="card-header"><span className="card-title">주차별 수주 트렌드</span></div>
        <p className="no-data">데이터 없음</p>
      </div>
    );
  }

  const data = weeks.map((w) => ({
    week: w.week,
    수주건수: w.count,
    수주금액: w.totalAmount,
  }));

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">주차별 수주 트렌드</span>
        <span className="card-badge">{weeks.length}주</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" />
          <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#8b8fa8' }} />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: '#8b8fa8' }}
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
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar yAxisId="left" dataKey="수주건수" fill="#93c5fd" radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="수주금액"
            stroke="#f97316"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#f97316' }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
