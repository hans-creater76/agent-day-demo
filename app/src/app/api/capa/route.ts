import { NextResponse } from 'next/server';

import { capaInput, createCapa } from '@/lib/capa';
import { getBatch } from '@/lib/batches';

export const runtime = 'nodejs';

export const POST = async (req: Request) => {
  const body = await req.json().catch(() => null);
  const batchNo = typeof body?.batch_no === 'string' ? body.batch_no : '';
  if (!(await getBatch(batchNo))) {
    return NextResponse.json({ error: '없는 배치입니다' }, { status: 404 });
  }
  const parsed = capaInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  return NextResponse.json(await createCapa(batchNo, parsed.data), { status: 201 });
};
