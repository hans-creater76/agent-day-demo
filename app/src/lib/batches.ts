import { pool } from '@/lib/db';
import { batchRiskCondition, isRisky, type Kpi } from '@/lib/kpi';

export const PAGE_SIZE = 20;

export type Batch = {
  batch_no: string;
  production_volume: number;
  defect_rate: number;
  quality_score: number;
  downtime_percentage: number;
  safety_incidents: number;
  capa_count: number;
};

export const riskReasons = (kpis: Kpi[], batch: Batch) =>
  kpis
    .filter((k) => isRisky(k.batchRisk, Number(batch[k.calc.column])))
    .map((k) => k.name.replace(/^평균 /, '').replace(/ 합계$/, ''));

const columns = `batch_no, production_volume, defect_rate, quality_score, downtime_percentage, safety_incidents,
  (SELECT count(*)::int FROM capa_actions c WHERE c.batch_no = production_batches.batch_no) AS capa_count`;

export const listBatches = async (kpis: Kpi[], page: number, riskOnly: boolean) => {
  const where = riskOnly ? `WHERE ${batchRiskCondition(kpis)}` : '';
  const total = (await pool.query(`SELECT count(*)::int AS n FROM production_batches ${where}`)).rows[0]
    .n as number;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM production_batches ${where} ORDER BY batch_seq LIMIT $1 OFFSET $2`,
    [PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );
  return { rows: rows as Batch[], total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
};

export const getBatch = async (batchNo: string) => {
  const { rows } = await pool.query(`SELECT ${columns} FROM production_batches WHERE batch_no = $1`, [
    batchNo,
  ]);
  return (rows[0] as Batch | undefined) ?? null;
};
