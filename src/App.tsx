import { useState, useEffect, useCallback } from 'react';
import { useOrderStore } from './hooks/useOrderStore';
import { computeSummary, aggregateByDealer, topN, aggregateByWeek, aggregateByRegion } from './utils/aggregation';
import DateFilter from './components/DateFilter';
import SummaryPanel from './components/SummaryPanel';
import DealerRanking from './components/DealerRanking';
import DealerTable from './components/DealerTable';
import DealerChart from './components/DealerChart';
import TrendChart from './components/TrendChart';
import RegionMap from './components/RegionMap';
import { fetchOrders } from './api/orders';
import type { DateRange } from './types';
import './index.css';

const NAV_ITEMS = [
  { label: '대시보드', active: true, icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  )},
  { label: '수주 목록', active: false, icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
    </svg>
  )},
  { label: '대리점 관리', active: false, icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  )},
  { label: '리포트', active: false, icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  )},
];

/** Date → YYYY-MM-DD */
function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** 기본 기간: 최근 3개월 */
function defaultRange(): { start: string; end: string } {
  const end = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - 3);
  return { start: toDateStr(start), end: toDateStr(end) };
}

export default function App() {
  const { state, dispatch } = useOrderStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState(defaultRange);

  const loadData = useCallback(async (start: string, end: string) => {
    setLoading(true);
    setError(null);
    const { records, error: err } = await fetchOrders(start, end);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    dispatch({ type: 'LOAD_RECORDS', payload: records });
  }, [dispatch]);

  // 최초 로드
  useEffect(() => {
    loadData(dateRange.start, dateRange.end);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleRangeChange(start: string, end: string) {
    setDateRange({ start, end });
    loadData(start, end);
  }

  const summary = computeSummary(state.allRecords);
  const dealerStats = aggregateByDealer(state.allRecords);
  const top10 = topN(dealerStats, 10);
  const weekStats = aggregateByWeek(state.allRecords);
  const regionStats = aggregateByRegion(state.allRecords);

  return (
    <div className="layout">
      {/* 로딩바 */}
      {loading && <div className="loading-bar" />}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">📈</div>
          수주 대시보드
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <div key={item.label} className={`sidebar-item${item.active ? ' active' : ''}`}>
              {item.icon}
              {item.label}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="main">
        {/* Topbar */}
        <header className="topbar">
          <span className="topbar-title">Dashboard</span>
          <div className="topbar-right">
            <DbDatePicker
              start={dateRange.start}
              end={dateRange.end}
              loading={loading}
              onChange={handleRangeChange}
            />
          </div>
        </header>

        {/* Content */}
        <main className="content">
          {error ? (
            <div className="empty-state">
              <div className="empty-state-icon">⚠️</div>
              <h3>데이터 조회 실패</h3>
              <p>{error}</p>
              <button
                className="topbar-upload-btn"
                style={{ marginTop: 12 }}
                onClick={() => loadData(dateRange.start, dateRange.end)}
              >
                재시도
              </button>
            </div>
          ) : loading && state.allRecords.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">⏳</div>
              <h3>데이터를 불러오는 중...</h3>
              <p>DB에서 수주 데이터를 조회하고 있습니다.</p>
            </div>
          ) : (
            <>
              <SummaryPanel stats={summary} />
              <div className="chart-grid">
                <TrendChart weeks={weekStats} />
                <DealerChart dealers={top10} />
              </div>
              <div style={{ marginBottom: 20 }}>
                <RegionMap regions={regionStats} />
              </div>
              <div className="bottom-grid">
                <DealerRanking dealers={top10} />
                <DealerTable dealers={dealerStats} />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

/** 상단 기간 선택 컴포넌트 */
function DbDatePicker({
  start, end, loading, onChange,
}: {
  start: string; end: string; loading: boolean;
  onChange: (start: string, end: string) => void;
}) {
  const [s, setS] = useState(start);
  const [e, setE] = useState(end);
  const [err, setErr] = useState('');

  function handleApply() {
    if (s > e) { setErr('시작일이 종료일보다 늦습니다.'); return; }
    setErr('');
    onChange(s, e);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <input
        type="date" value={s} disabled={loading}
        onChange={(ev) => setS(ev.target.value)}
        style={{ border: '1px solid #e8eaf0', borderRadius: 8, padding: '6px 10px', fontSize: 13, background: '#f4f6fb' }}
      />
      <span style={{ color: '#c4c7d4', fontSize: 13 }}>~</span>
      <input
        type="date" value={e} disabled={loading}
        onChange={(ev) => setE(ev.target.value)}
        style={{ border: '1px solid #e8eaf0', borderRadius: 8, padding: '6px 10px', fontSize: 13, background: '#f4f6fb' }}
      />
      <button className="topbar-upload-btn" onClick={handleApply} disabled={loading}>
        {loading ? '조회 중...' : '조회'}
      </button>
      {err && <span style={{ fontSize: 12, color: '#ef4444' }}>{err}</span>}
    </div>
  );
}
