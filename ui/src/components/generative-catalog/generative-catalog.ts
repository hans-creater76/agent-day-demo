import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

export const generativeCatalog = defineCatalog(schema, {
  components: {
    Stack: {
      props: z.object({
        direction: z.enum(['vertical', 'horizontal']).nullable(),
      }),
      slots: ['default'],
      description: '다른 블록을 세로 또는 가로로 나열한다.',
    },
    Card: {
      props: z.object({
        title: z.string(),
        description: z.string().nullable(),
      }),
      slots: ['default'],
      description: '제목이 있는 묶음. 안에 다른 블록을 넣는다.',
    },
    Metric: {
      props: z.object({
        label: z.string(),
        value: z.string(),
        unit: z.string().nullable(),
      }),
      description: '숫자 하나. value는 query_database 결과를 그대로 옮긴 문자열.',
    },
    Badge: {
      props: z.object({
        text: z.string(),
        tone: z.enum(['default', 'danger', 'muted']).nullable(),
      }),
      description: '짧은 상태 표시.',
    },
    Text: {
      props: z.object({ text: z.string() }),
      description: '짧은 설명 문장.',
    },
    DataTable: {
      props: z.object({
        query: z.string().describe('LIMIT 없는 SELECT 하나. 열 이름은 사람이 읽는 이름(AS "…")'),
      }),
      description: '표. 서버가 20행씩 나누어 보여 준다.',
    },
  },
  actions: {},
});
