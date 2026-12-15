import { NextResponse } from 'next/server';

import { queryPage } from '@/lib/readonly-db';
import { getQuery } from '@/lib/saved-queries';

export const runtime = 'nodejs';

export const GET = async (req: Request) => {
  const url = new URL(req.url);
  const sql = getQuery(url.searchParams.get('id') ?? '');
  if (!sql) return NextResponse.json({ error: '만료되었습니다. 다시 질문해 주세요.' }, { status: 404 });
  const page = Math.max(0, Number.parseInt(url.searchParams.get('page') ?? '0', 10) || 0);
  try {
    return NextResponse.json(await queryPage(sql, page));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : '조회하지 못했습니다' }, { status: 400 });
  }
};
