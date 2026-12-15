export const dynamic = 'force-dynamic';

import { Badge } from '@repo/ui/badge';
import { Link } from '@repo/ui/link';
import { Table } from '@repo/ui/table';

import { listBatches, riskReasons, type Batch } from '@/lib/batches';
import { fetchKpiDefinitions, formatValue } from '@/lib/kpi';

type Row = Batch & { id: string; reasons: string[] };

const BatchesPage = async ({ searchParams }: { searchParams: Promise<{ page?: string; risk?: string }> }) => {
  const sp = await searchParams;
  const riskOnly = sp.risk === '1';
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);
  const kpis = await fetchKpiDefinitions();
  const { rows, total, totalPages } = await listBatches(kpis, page, riskOnly);
  const data: Row[] = rows.map((r) => ({ ...r, id: r.batch_no, reasons: riskReasons(kpis, r) }));

  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">배치 목록</h1>
      <section className="flex flex-col gap-4" aria-labelledby="list-h">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="list-h" className="text-lg font-semibold">
            {riskOnly ? '위험 배치' : '전체 배치'} {formatValue(total)}건
          </h2>
          <Link href={riskOnly ? '/batches' : '/batches?risk=1'} className="underline">
            {riskOnly ? '전체 배치 보기' : '위험 배치만 보기'}
          </Link>
        </div>
        <Table<Row>
          data={data}
          pagination={{ totalPages, currentPage: page, rootUrl: '/batches', query: riskOnly ? 'risk=1' : undefined }}
          columns={[
            { title: '배치', field: 'batch_no', Cell: ({ entry }) => <Link href={`/batches/${entry.batch_no}`} className="text-primary underline">{entry.batch_no}</Link> },
            { title: '생산량(개)', field: 'production_volume' },
            { title: '불량률(개/1,000개)', field: 'defect_rate', Cell: ({ entry }) => <>{formatValue(entry.defect_rate)}</> },
            { title: '품질점수', field: 'quality_score', Cell: ({ entry }) => <>{formatValue(entry.quality_score)}</> },
            { title: '다운타임(%)', field: 'downtime_percentage', Cell: ({ entry }) => <>{formatValue(entry.downtime_percentage)}</> },
            { title: '안전사고(건)', field: 'safety_incidents' },
            {
              title: '위험',
              field: 'reasons',
              Cell: ({ entry }) =>
                entry.reasons.length ? (
                  <span className="flex flex-wrap gap-1">
                    {entry.reasons.map((r) => (
                      <Badge key={r} variant="destructive">{r}</Badge>
                    ))}
                  </span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                ),
            },
            { title: '시정조치', field: 'capa_count', Cell: ({ entry }) => <>{entry.capa_count}건</> },
          ]}
        />
      </section>
    </main>
  );
};

export default BatchesPage;
