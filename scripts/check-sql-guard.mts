import { assertAllowedCalculations } from '../app/src/lib/sql-guard.ts';

const cases: [string, boolean][] = [
  ['SELECT avg("DefectRate") FROM batches', true],
  ['SELECT count(*), sum(x) FROM t', true],
  ['SELECT round(avg(x)::numeric,2) AS a FROM t WHERE x > (SELECT avg(x) FROM t)', true],
  ['SELECT avg(x) OVER () FROM t', true],
  ['SELECT max(x) FROM t', false],
  ['SELECT MIN(x) FROM t', false],
  ['SELECT * FROM t WHERE x = (SELECT max(x) FROM t)', false],
  ['SELECT greatest(a,b) FROM t', false],
  ['SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY x) FROM t', false],
  ['SELECT stddev(x) FROM t', false],
  ['SELECT max(x) OVER () FROM t', false],
  ['SELECT public.max(x) FROM t', false],
  ['SELECT array_agg(x) FROM t', false],
  ['SELECT a FROM t; SELECT 1', false],
  ['SELECT "DefectRate" FROM t ORDER BY "DefectRate" DESC LIMIT 1', false],
  ['SELECT * FROM t ORDER BY x ASC LIMIT 1 OFFSET 0', false],
  ['SELECT * FROM t ORDER BY x DESC LIMIT 20', true],
  ['SELECT * FROM t LIMIT 1', true],
  ['SELECT round(max(defect_rate)::numeric,2) FROM production_batches', false],
  ['SELECT coalesce(max(defect_rate),0) FROM production_batches', false],
  ['SELECT round(coalesce(min(x),0)) FROM t', false],
  ['SELECT abs(round(greatest(a,b))) FROM t', false],
  ['SELECT round(coalesce(avg(x),0)::numeric,2) FROM t', true],
  ['SELECT round(sum(x)), nullif(count(*),0) FROM t', true],
  ['SELECT avg(x) FILTER (WHERE y > 0) FROM t', false],
  ['SELECT round(avg(x) FILTER (WHERE y > 0)) FROM t', false],
];

let failed = 0;
for (const [q, ok] of cases) {
  let allowed = true;
  try {
    assertAllowedCalculations(q);
  } catch {
    allowed = false;
  }
  if (allowed !== ok) failed++;
  console.log(allowed === ok ? 'PASS' : 'FAIL', q);
}
process.exit(failed ? 1 : 0);
