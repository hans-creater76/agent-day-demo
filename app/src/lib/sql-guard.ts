import { astVisitor, parse } from 'pgsql-ast-parser';

// 집계는 평균·개수·합계만 허용한다. 그 밖의 집계·윈도·GREATEST/LEAST 등은 모두 거부하는 허용 목록 방식이다.
const AGGREGATES = new Set(['avg', 'count', 'sum']);
const SCALARS = new Set([
  'round', 'coalesce', 'nullif', 'abs', 'ceil', 'ceiling', 'floor', 'lower', 'upper', 'concat',
  'to_char', 'date_trunc', 'length', 'trim', 'now', 'current_date',
]);

export class CalcNotAllowedError extends Error {}

export const assertAllowedCalculations = (sql: string) => {
  let ast;
  try {
    ast = parse(sql);
  } catch {
    throw new CalcNotAllowedError('SQL을 해석하지 못했습니다. 더 단순한 SELECT로 바꿔 주세요');
  }
  if (ast.length !== 1) throw new CalcNotAllowedError('SELECT 한 문장만 실행할 수 있습니다');
  const bad = new Set<string>();
  astVisitor((v) => ({
    call: (c) => {
      v.super().call(c);
      const name = c.function.name.toLowerCase();
      if (!AGGREGATES.has(name) && !SCALARS.has(name)) bad.add(name);
      else if (AGGREGATES.has(name) && (c.filter || c.orderBy)) bad.add(`${name}(필터/정렬)`);
    },
    // ORDER BY … LIMIT 1은 최댓값·최솟값을 구하는 우회 경로라 막는다.
    selection: (s) => {
      v.super().selection(s);
      const lim = s.limit?.limit;
      if (s.orderBy?.length && lim && !(lim.type === 'integer' && lim.value > 1)) bad.add('ORDER BY … LIMIT 1(최대·최소 조회)');
    },
  })).statement(ast[0]);
  if (bad.size) {
    throw new CalcNotAllowedError(
      `허용되지 않는 계산입니다: ${[...bad].join(', ')}. 평균·개수·합계만 계산할 수 있습니다`,
    );
  }
};
