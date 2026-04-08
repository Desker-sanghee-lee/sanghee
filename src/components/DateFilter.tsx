import { useState, useEffect } from 'react';
import type { OrderRecord, DateRange } from '../types';
import { filterByDateRange } from '../utils/dateFilter';

interface DateFilterProps {
  records: OrderRecord[];
  onChange: (filtered: OrderRecord[], range: DateRange) => void;
  disabled: boolean;
}

function parseDateLocal(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function DateFilter({ records, onChange, disabled }: DateFilterProps) {
  const [startValue, setStartValue] = useState('');
  const [endValue, setEndValue] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (records.length === 0) {
      setStartValue(''); setEndValue(''); setError('');
      return;
    }
    const dates = records.map((r) => r.orderDate.getTime());
    const newStart = formatDateLocal(new Date(Math.min(...dates)));
    const newEnd = formatDateLocal(new Date(Math.max(...dates)));
    setStartValue(newStart); setEndValue(newEnd); setError('');
    const range: DateRange = { start: parseDateLocal(newStart), end: parseDateLocal(newEnd) };
    onChange(filterByDateRange(records, range), range);
  }, [records]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleChange(nextStart: string, nextEnd: string) {
    if (!nextStart || !nextEnd) return;
    const start = parseDateLocal(nextStart);
    const end = parseDateLocal(nextEnd);
    if (start > end) { setError('시작일은 종료일보다 이전이어야 합니다.'); return; }
    setError('');
    const range: DateRange = { start, end };
    onChange(filterByDateRange(records, range), range);
  }

  return (
    <div className="filter-bar">
      <span className="filter-bar-label">기간</span>
      <div className="filter-date-group">
        <input
          type="date" value={startValue} disabled={disabled}
          onChange={(e) => { setStartValue(e.target.value); handleChange(e.target.value, endValue); }}
        />
        <span className="filter-sep">~</span>
        <input
          type="date" value={endValue} disabled={disabled}
          onChange={(e) => { setEndValue(e.target.value); handleChange(startValue, e.target.value); }}
        />
      </div>
      {error && <span className="filter-error" role="alert">{error}</span>}
    </div>
  );
}
