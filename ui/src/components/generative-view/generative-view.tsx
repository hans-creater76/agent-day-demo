'use client';

import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import { useEffect, useState } from 'react';

import { cn } from '../../utils/cn';
import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '../table';
import { generativeCatalog } from '../generative-catalog';

type Page = { columns: string[]; rows: Record<string, unknown>[]; total: number; page: number; pageSize: number };

const DataTableBlock = ({ queryId }: { queryId: string }) => {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/rows?id=${encodeURIComponent(queryId)}&page=${page}`)
      .then(async (res) => {
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok) setError(body.error ?? '표를 불러오지 못했습니다');
        else {
          setError('');
          setData(body);
        }
      })
      .catch(() => {
        if (!cancelled) setError('표를 불러오지 못했습니다');
      });
    return () => {
      cancelled = true;
    };
  }, [queryId, page]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return (
    <div className="flex flex-col gap-2">
      <TableElement>
        <TableHeader>
          <TableRow>
            {data.columns.map((c) => (
              <TableHead key={c} className="whitespace-nowrap">
                {c}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((r, i) => (
            <TableRow key={i}>
              {data.columns.map((c) => (
                <TableCell key={c} className="whitespace-nowrap">
                  {String(r[c] ?? '')}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </TableElement>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          전체 {data.total.toLocaleString('ko-KR')}행 · {page + 1}/{pages}쪽
        </span>
        <span className="flex gap-1">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
            이전
          </Button>
          <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
            다음
          </Button>
        </span>
      </div>
    </div>
  );
};

const { registry } = defineRegistry(generativeCatalog, {
  components: {
    Stack: ({ props, children }) => (
      <div className={cn('flex gap-3', props.direction === 'horizontal' ? 'flex-row flex-wrap' : 'flex-col')}>
        {children}
      </div>
    ),
    Card: ({ props, children }) => (
      <Card>
        <CardHeader className="p-4">
          <CardTitle>{props.title}</CardTitle>
          {props.description && <CardDescription>{props.description}</CardDescription>}
        </CardHeader>
        <CardContent className="p-4 pt-0">{children}</CardContent>
      </Card>
    ),
    Metric: ({ props }) => (
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{props.label}</span>
        <span className="text-2xl font-semibold">
          {props.value} {props.unit && <span className="text-sm font-normal">{props.unit}</span>}
        </span>
      </div>
    ),
    Badge: ({ props }) => (
      <Badge variant={props.tone === 'danger' ? 'destructive' : props.tone === 'muted' ? 'secondary' : 'default'}>
        {props.text}
      </Badge>
    ),
    Text: ({ props }) => <p className="text-sm">{props.text}</p>,
    DataTable: ({ props }) => <DataTableBlock queryId={props.query} />,
  },
});

export const GenerativeView = ({ spec }: { spec: Parameters<typeof Renderer>[0]['spec'] }) => (
  <JSONUIProvider registry={registry} initialState={spec?.state ?? {}}>
    <Renderer spec={spec} registry={registry} />
  </JSONUIProvider>
);
