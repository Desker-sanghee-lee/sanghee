import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import sql from 'mssql';

// ── 환경변수 검증 ──────────────────────────────────────────
const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`[오류] .env 파일에 필수 환경변수가 없습니다: ${missing.join(', ')}`);
  process.exit(1);
}

const dbConfig: sql.config = {
  server: process.env.DB_HOST!,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME!,
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  connectionTimeout: 15000,
  requestTimeout: 30000,
};

// ── DB 연결 ────────────────────────────────────────────────
let pool: sql.ConnectionPool;

async function connectDB() {
  try {
    pool = await sql.connect(dbConfig);
    console.log('[DB] MSSQL 연결 성공');
  } catch (err) {
    console.error('[오류] DB 연결 실패:', (err as Error).message);
    process.exit(1);
  }
}

// ── Express 앱 ─────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());

/**
 * GET /api/orders?start=YYYY-MM-DD&end=YYYY-MM-DD
 * 기간 내 데스커 수주 데이터 조회
 */
app.get('/api/orders', async (req, res) => {
  const { start, end } = req.query as { start?: string; end?: string };

  if (!start || !end) {
    return res.status(400).json({ error: 'start, end 파라미터가 필요합니다.' });
  }

  try {
    const result = await pool.request()
      .input('start', sql.NVarChar, start)
      .input('end', sql.NVarChar, end)
      .query(`
        SELECT [회사], [브랜드], [실적대리점], [수주번호],
          SUM([수주금액]) AS [수주금액],
          MIN([주문일자]) AS [주문일자],
          [시도], [시군구]
        FROM [iloom].[DM_ERP_일룸_수주건별매출현황_OOR0050_M01]
        WHERE [구분] = '수주'
          AND [수주특성] = '(일반)'
          AND [주문일자] >= @start
          AND [주문일자] <= @end
          AND [브랜드] = '데스커'
        GROUP BY [회사], [브랜드], [실적대리점], [수주번호], [시도], [시군구]
      `);

    return res.json({ data: result.recordset });
  } catch (err) {
    console.error('[오류] 쿼리 실행 실패:', (err as Error).message);
    return res.status(500).json({ error: '데이터 조회 중 오류가 발생했습니다.' });
  }
});

// ── 서버 시작 ──────────────────────────────────────────────
const PORT = process.env.PORT || 3001;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[서버] http://localhost:${PORT} 에서 실행 중`);
  });
});
