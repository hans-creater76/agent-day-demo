'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@repo/ui/button';
import { Input } from '@repo/ui/input';
import { Label } from '@repo/ui/form';
import { Textarea } from '@repo/ui/textarea';

import { CAPA_STATUSES, type Capa } from '@/lib/capa-shared';

const fieldClass = 'flex flex-col gap-1.5';

export const CapaForm = ({ batchNo, capa }: { batchNo: string; capa?: Capa }) => {
  const router = useRouter();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setSaving(true);
    setError('');
    setSaved(false);
    const res = await fetch(capa ? `/api/capa/${capa.id}` : '/api/capa', {
      method: capa ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, batch_no: batchNo }),
    });
    setSaving(false);
    if (!res.ok) {
      setError((await res.json().catch(() => null))?.error ?? '저장하지 못했습니다');
      return;
    }
    if (!capa) form.reset();
    setSaved(true);
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className={`${fieldClass} sm:col-span-2`}>
        <Label htmlFor={`title-${capa?.id ?? 'new'}`}>제목</Label>
        <Input id={`title-${capa?.id ?? 'new'}`} name="title" defaultValue={capa?.title} required maxLength={200} />
      </div>
      <div className={fieldClass}>
        <Label htmlFor={`cause-${capa?.id ?? 'new'}`}>원인</Label>
        <Textarea id={`cause-${capa?.id ?? 'new'}`} name="cause" rows={3} defaultValue={capa?.cause} required />
      </div>
      <div className={fieldClass}>
        <Label htmlFor={`action-${capa?.id ?? 'new'}`}>조치 내용</Label>
        <Textarea id={`action-${capa?.id ?? 'new'}`} name="action" rows={3} defaultValue={capa?.action} required />
      </div>
      <div className={fieldClass}>
        <Label htmlFor={`owner-${capa?.id ?? 'new'}`}>담당자</Label>
        <Input id={`owner-${capa?.id ?? 'new'}`} name="owner" defaultValue={capa?.owner} required />
      </div>
      <div className={fieldClass}>
        <Label htmlFor={`due-${capa?.id ?? 'new'}`}>기한</Label>
        <Input id={`due-${capa?.id ?? 'new'}`} name="due_date" type="date" defaultValue={capa?.due_date} required />
      </div>
      <div className={fieldClass}>
        <Label htmlFor={`status-${capa?.id ?? 'new'}`}>상태</Label>
        <select
          id={`status-${capa?.id ?? 'new'}`}
          name="status"
          defaultValue={capa?.status ?? '열림'}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {CAPA_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" isLoading={saving}>
          {capa ? '수정 저장' : '시정조치 등록'}
        </Button>
        {saved && <span className="text-sm text-muted-foreground">저장했습니다</span>}
        {error && <span role="alert" className="text-sm text-destructive">{error}</span>}
      </div>
    </form>
  );
};
