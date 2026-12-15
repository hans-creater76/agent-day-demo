import { pool } from '@/lib/db';
import { capaInput, type Capa, type CapaInput } from '@/lib/capa-shared';

export { capaInput };
export type { Capa };

const columns = `id, batch_no, title, cause, action, owner, to_char(due_date, 'YYYY-MM-DD') AS due_date, status`;

export const listCapa = async (batchNo: string) =>
  (await pool.query(`SELECT ${columns} FROM capa_actions WHERE batch_no = $1 ORDER BY id DESC`, [batchNo]))
    .rows as Capa[];

export const createCapa = async (batchNo: string, v: CapaInput) =>
  (
    await pool.query(
      `INSERT INTO capa_actions (batch_no, title, cause, action, owner, due_date, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING ${columns}`,
      [batchNo, v.title, v.cause, v.action, v.owner, v.due_date, v.status],
    )
  ).rows[0] as Capa;

export const updateCapa = async (id: number, v: CapaInput) =>
  (
    await pool.query(
      `UPDATE capa_actions SET title=$2, cause=$3, action=$4, owner=$5, due_date=$6, status=$7, updated_at=now()
       WHERE id=$1 RETURNING ${columns}`,
      [id, v.title, v.cause, v.action, v.owner, v.due_date, v.status],
    )
  ).rows[0] as Capa | undefined;
