export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';

import { Badge } from '@repo/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/card';
import { Link } from '@repo/ui/link';

import { CapaForm } from '@/components/capa-form';
import { getBatch, riskReasons } from '@/lib/batches';
import { listCapa } from '@/lib/capa';
import { fetchKpiDefinitions, formatValue } from '@/lib/kpi';

const BatchPage = async ({ params }: { params: Promise<{ batchNo: string }> }) => {
  const { batchNo } = await params;
  const batch = await getBatch(batchNo);
  if (!batch) notFound();
  const [kpis, capas] = await Promise.all([fetchKpiDefinitions(), listCapa(batchNo)]);
  const reasons = riskReasons(kpis, batch);

  return (
    <main className="flex flex-col gap-8 p-6">
      <div className="flex flex-col gap-2">
        <Link href="/batches" className="text-sm">← 배치 목록</Link>
        <h1 className="text-2xl font-semibold">배치 {batch.batch_no}</h1>
      </div>

      <section className="flex flex-col gap-4" aria-labelledby="values-h">
        <h2 id="values-h" className="text-lg font-semibold">품질 값</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {kpis.map((k) => (
            <Card key={k.id}>
              <CardHeader>
                <CardDescription>{k.name.replace(/^평균 /, '').replace(/ 합계$/, '')}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-semibold">
                  {formatValue(Number(batch[k.calc.column]))}{' '}
                  <span className="text-sm font-normal text-muted-foreground">{k.unit}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="flex flex-wrap items-center gap-2 text-sm">
          {reasons.length ? (
            <>
              위험 사유:
              {reasons.map((r) => (
                <Badge key={r} variant="destructive">{r}</Badge>
              ))}
            </>
          ) : (
            <Badge variant="secondary">위험 기준에 해당하지 않음</Badge>
          )}
        </p>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="new-h">
        <h2 id="new-h" className="text-lg font-semibold">시정조치 등록</h2>
        <Card>
          <CardContent className="pt-6">
            <CapaForm batchNo={batchNo} />
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="list-h">
        <h2 id="list-h" className="text-lg font-semibold">시정조치 기록 {capas.length}건</h2>
        {capas.length === 0 && <p className="text-sm text-muted-foreground">아직 기록이 없습니다.</p>}
        {capas.map((c) => (
          <Card key={`${c.id}`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                {c.title}
                <Badge variant={c.status === '완료' ? 'secondary' : 'default'}>{c.status}</Badge>
              </CardTitle>
              <CardDescription>담당 {c.owner} · 기한 {c.due_date}</CardDescription>
            </CardHeader>
            <CardContent>
              <CapaForm batchNo={batchNo} capa={c} />
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
};

export default BatchPage;
