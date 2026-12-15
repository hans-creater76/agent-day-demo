export const dynamic = 'force-dynamic';

import { Badge } from '@repo/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/card';
import { Link } from '@repo/ui/link';

import { pool } from '@/lib/db';
import { computeKpis, countRiskyBatches, describeRisk, fetchKpiDefinitions, formatValue } from '@/lib/kpi';

const HomePage = async () => {
  const kpis = await fetchKpiDefinitions();
  const [results, riskyCount] = await Promise.all([computeKpis(kpis), countRiskyBatches(kpis)]);
  const total = (await pool.query('SELECT count(*)::int AS n FROM production_batches')).rows[0].n as number;
  const openCapa = (await pool.query("SELECT count(*)::int AS n FROM capa_actions WHERE status <> '완료'"))
    .rows[0].n as number;

  return (
    <main className="flex flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">품질 현황 요약</h1>

      <section className="flex flex-col gap-4" aria-labelledby="kpi-h">
        <h2 id="kpi-h" className="text-lg font-semibold">
          핵심 지표 (전체 {formatValue(total)}개 배치)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map(({ kpi, value, risky }) => (
            <Card key={kpi.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  {kpi.name}
                  {kpi.aggregateRisk && (
                    <Badge variant={risky ? 'destructive' : 'secondary'}>{risky ? '위험' : '정상'}</Badge>
                  )}
                </CardTitle>
                <CardDescription>위험 기준: {describeRisk(kpi.aggregateRisk)}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">
                  {formatValue(value)}{' '}
                  <span className="text-base font-normal text-muted-foreground">{kpi.unit}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="risk-h">
        <h2 id="risk-h" className="text-lg font-semibold">
          위험 배치와 시정조치
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>위험 배치</CardTitle>
              <CardDescription>
                배치 기준을 하나라도 넘은 배치:{' '}
                {kpis
                  .filter((k) => k.batchRisk)
                  .map((k) => `${k.name} ${describeRisk(k.batchRisk)}`)
                  .join(' · ')}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <p className="text-3xl font-semibold">{formatValue(riskyCount)}건</p>
              <Link href="/batches?risk=1">위험 배치만 보기 →</Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>진행 중인 시정조치</CardTitle>
              <CardDescription>상태가 열림 또는 진행 중인 건</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{formatValue(openCapa)}건</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
};

export default HomePage;
