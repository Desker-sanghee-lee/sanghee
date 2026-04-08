import { useRef, useState } from 'react';
import { parseCSV } from '../utils/csvParser';
import type { OrderRecord } from '../types';

interface CSVUploaderProps {
  onUpload: (records: OrderRecord[]) => void;
  onError: (message: string) => void;
}

export function CSVUploader({ onUpload, onError }: CSVUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      try {
        const records = parseCSV(text);
        onUpload(records);
      } catch (err) {
        const message = err instanceof Error ? err.message : '파일 파싱 중 오류가 발생했습니다.';
        setErrorMessage(message);
        onError(message);
      }
    };
    reader.readAsText(file, 'utf-8');
    // 같은 파일 재선택 허용
    e.target.value = '';
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="topbar-upload-input"
        onChange={handleFileChange}
      />
      <button className="topbar-upload-btn" onClick={() => inputRef.current?.click()}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        CSV 업로드
      </button>
      {errorMessage && (
        <span className="topbar-error" role="alert">{errorMessage}</span>
      )}
    </>
  );
}
