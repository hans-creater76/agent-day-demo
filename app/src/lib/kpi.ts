import { z } from 'zod';

import { env } from '@/config/env';
import { pool } from '@/lib/db';

// 계산에 쓸 수 있는 열: API가 준 열 이름은 이 목록을 통과해야만 SQL에 들어간다.
export const KPI_COLUMNS = [
  'production_volume',
  'defect_rate',
  'quality_score',
  'downtime_percentage',
  'safety_incidents',
] as const;

const riskSchema = z
  .object({ operator: z.enum(['>', '>=', '<', '<=']), value: z.number() })
  .nullable();

const kpiSchema = z.object({
  id: z.string().regex(/^[a-z_]+$/),
  name: z.string(),
  calc: z.object({
    op: z.enum(['avg', 'count', 'sum']),
    column: z.enum(KPI_COLUMNS),
  }),
  unit: z.string(),
  aggregateRisk: riskSchema,
  batchRisk: riskSchema,
});

export type Kpi = z.infer<typeof kpiSchema>;
type Risk = z.infer<typeof riskSchema>;

export const fetchKpiDefinitions = async (): Promise<Kpi[]> => {
  const res = await fetch(`${env.API_BASE_URL}/kpi-definitions`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`KPI 정의 API 오류 (${res.status})`);
  return z.object({ kpis: z.array(kpiSchema) }).parse(await res.json()).kpis;
};

export const isRisky = (risk: Risk, value: number) => {
  if (!risk) return false;
  switch (risk.operator) {
    case '>':
      return value > risk.value;
    case '>=':
      return value >= risk.value;
    case '<':
      return value < risk.value;
    default:
      return value <= risk.value;
  }
};

export const describeRisk = (risk: Risk) => (risk ? `${risk.operator} ${risk.value}` : '기준 없음');

// 열 이름은 zod enum, 값은 z.number()를 통과했으므로 SQL에 그대로 넣어도 안전하다.
export const batchRiskCondition = (kpis: Kpi[]) => {
  const parts = kpis
    .filter((k) => k.batchRisk)
    .map((k) => `${k.calc.column} ${k.batchRisk!.operator} ${k.batchRisk!.value}`);
  return parts.length ? `(${parts.join(' OR ')})` : 'false';
};

export type KpiResult = { kpi: Kpi; value: number; risky: boolean };

export const computeKpis = async (kpis: Kpi[], riskOnly = false): Promise<KpiResult[]> => {
  const where = riskOnly ? `WHERE ${batchRiskCondition(kpis)}` : '';
  const selects = kpis.map((k, i) => `${k.calc.op}(${k.calc.column})::float8 AS k${i}`);
  const { rows } = await pool.query(`SELECT ${selects.join(', ')} FROM production_batches ${where}`);
  return kpis.map((kpi, i) => {
    const value = Number(rows[0][`k${i}`] ?? 0);
    return { kpi, value, risky: isRisky(kpi.aggregateRisk, value) };
  });
};

export const countRiskyBatches = async (kpis: Kpi[]) => {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS n FROM production_batches WHERE ${batchRiskCondition(kpis)}`,
  );
  return rows[0].n as number;
};

export const formatValue = (v: number) => v.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
