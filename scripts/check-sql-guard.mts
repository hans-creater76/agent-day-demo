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
