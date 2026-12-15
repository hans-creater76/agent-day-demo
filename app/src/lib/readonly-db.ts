import { Pool } from 'pg';

import { env } from '@/config/env';
import { assertAllowedCalculations } from '@/lib/sql-guard';

const g = globalThis as unknown as { roPool?: Pool };
const roPool = g.roPool ?? new Pool({ connectionString: env.READONLY_DATABASE_URL, max: 4 });
if (process.env.NODE_ENV !== 'production') g.roPool = roPool;

export const PAGE_SIZE = 20;

// SELECT/WITH 한 문장만 허용한다. 실제 방어선은 읽기 전용 계정과 READ ONLY 트랜잭션이다.
export const cleanQuery = (sql: string) => {
  const q = sql.trim().replace(/;+\s*$/, '');
  if (!/^(select|with)\b/i.test(q) || q.includes(';')) throw new Error('SELECT 한 문장만 실행할 수 있습니다');
  assertAllowedCalculations(q);
  return q;
};

const inReadOnly = async <T>(fn: (c: import('pg').PoolClient) => Promise<T>) => {
  const client = await roPool.connect();
  try {
    await client.query('BEGIN READ ONLY');
    return await fn(client);
  } finally {
    await client.query('ROLLBACK').catch(() => undefined);
    client.release();
  }
};

export const runQuery = (sql: string, limit = 50) =>
  inReadOnly(async (c) => {
    const r = await c.query(`SELECT * FROM (${cleanQuery(sql)}) q LIMIT ${limit}`);
    return r.rows as Record<string, unknown>[];
  });

export const queryPage = (sql: string, page: number) =>
  inReadOnly(async (c) => {
    const q = cleanQuery(sql);
    const total = Number((await c.query(`SELECT count(*) AS n FROM (${q}) q`)).rows[0].n);
    const r = await c.query(`SELECT * FROM (${q}) q LIMIT ${PAGE_SIZE} OFFSET ${page * PAGE_SIZE}`);
    return {
      columns: r.fields.map((f) => f.name),
      rows: r.rows as Record<string, unknown>[],
      total,
      page,
      pageSize: PAGE_SIZE,
    };
  });

export const describeSchema = async () => {
  const { rows } = await roPool.query(
    `SELECT table_name, column_name, data_type FROM information_schema.columns
     WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`,
  );
  const tables = new Map<string, string[]>();
  for (const r of rows) tables.set(r.table_name, [...(tables.get(r.table_name) ?? []), `${r.column_name} ${r.data_type}`]);
  return [...tables].map(([t, cols]) => `${t}(${cols.join(', ')})`).join('\n');
};
