import { NextResponse } from 'next/server';

import { capaInput, updateCapa } from '@/lib/capa';

export const runtime = 'nodejs';

export const PATCH = async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const id = Number((await ctx.params).id);
  const parsed = capaInput.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !parsed.success) {
    return NextResponse.json(
      { error: parsed.success ? '잘못된 번호입니다' : parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const row = await updateCapa(id, parsed.data);
  if (!row) return NextResponse.json({ error: '없는 시정조치입니다' }, { status: 404 });
  return NextResponse.json(row);
};
