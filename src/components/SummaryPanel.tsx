import type { SummaryStats } from '../types';

interface SummaryPanelProps {
  stats: SummaryStats;
}

const CARDS = [
  {
    key: 'totalCount' as const,
    label: '총 수주건수',
    icon: '📦',
    iconClass: 'blue',
    format: (v: number) => `${v.toLocaleString()} 건`,
    sub: '취소/반품 포함',
  },
  {
    key: 'totalAmount' as const,
    label: '총 수주금액',
    icon: '💰',
    iconClass: 'orange',
    format: (v: number) => `${v.toLocaleString()} 원`,
    sub: '음수(취소) 포함 합산',
  },
  {
    key: 'averageAmount' as const,
    label: '평균 수주금액',
    icon: '📊',
    iconClass: 'green',
    format: (v: number) => `${v.toLocaleString()} 원`,
    sub: '건당 평균 (반올림)',
  },
];

export default function SummaryPanel({ stats }: SummaryPanelProps) {
  return (
    <div className="summary-grid">
      {CARDS.map(({ key, label, icon, iconClass, format, sub }) => (
        <div className="summary-card" key={key}>
          <div className="summary-card-header">
            <span className="summary-card-label">{label}</span>
            <span className={`summary-card-icon ${iconClass}`}>{icon}</span>
          </div>
          <div className="summary-card-value">{format(stats[key])}</div>
          <div className="summary-card-sub">{sub}</div>
        </div>
      ))}
    </div>
  );
}
