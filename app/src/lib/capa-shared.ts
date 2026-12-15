import { z } from 'zod';

export const CAPA_STATUSES = ['열림', '진행 중', '완료'] as const;

export const capaInput = z.object({
  title: z.string().trim().min(1, '제목을 입력하세요').max(200),
  cause: z.string().trim().min(1, '원인을 입력하세요').max(2000),
  action: z.string().trim().min(1, '조치 내용을 입력하세요').max(2000),
  owner: z.string().trim().min(1, '담당자를 입력하세요').max(100),
  due_date: z.iso.date('기한을 입력하세요'),
  status: z.enum(CAPA_STATUSES),
});

export type CapaInput = z.infer<typeof capaInput>;
export type Capa = CapaInput & { id: number; batch_no: string };
