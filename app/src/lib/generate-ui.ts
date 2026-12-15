import { CopilotClient, approveAll, defineTool } from '@github/copilot-sdk';
import { generativeCatalog } from '@repo/ui/generative-catalog';
import { compileSpecStream } from '@json-render/core';
import { validateSpec } from '@json-render/core';
import { z } from 'zod';

import { env } from '@/config/env';
import { batchRiskCondition, fetchKpiDefinitions } from '@/lib/kpi';
import { cleanQuery, describeSchema, runQuery } from '@/lib/readonly-db';
import { saveQuery } from '@/lib/saved-queries';
import { uiNotes } from '@/lib/ui-notes';

const g = globalThis as unknown as { copilotClient?: Promise<CopilotClient> };

const getClient = () =>
  (g.copilotClient ??= (async () => {
    // 코드스페이스에 COPILOT_CLI_PATH가 있으면 SDK와 맞지 않는 CLI를 쓰므로 SDK에 딸린 런타임을 쓰게 한다.
    const client = new CopilotClient({
      env: { ...process.env, COPILOT_CLI_PATH: undefined },
      gitHubToken: process.env.COPILOT_GITHUB_TOKEN ?? process.env.GITHUB_TOKEN,
    });
    await client.start();
    return client;
  })().catch((e) => {
    g.copilotClient = undefined;
    throw e;
  }));

const allowed = new Set(Object.keys(generativeCatalog.data.components));

const buildSystem = async () => {
  const kpis = await fetchKpiDefinitions();
  const defs = kpis.map(
    (k) =>
      `${k.name}: ${k.calc.op}(${k.calc.column}) ${k.unit}, 집계 위험 ${k.aggregateRisk ? `${k.aggregateRisk.operator} ${k.aggregateRisk.value}` : '없음'}, 배치 위험 ${k.batchRisk ? `${k.batchRisk.operator} ${k.batchRisk.value}` : '없음'}`,
  );
  return [
    generativeCatalog.prompt({
      customRules: [
        '카탈로그의 블록만 쓴다. 모든 숫자는 query_database가 돌려준 값이며 지어내지 않는다.',
        '목록은 LIMIT 없는 SELECT를 가진 DataTable로 보여 준다(서버가 20행씩 나눈다). 열 이름은 질문의 언어로 AS "…"를 붙이고 소수는 round(x::numeric, 2)로 둘 칸까지만 쓴다.',
        '이어지는 질문은 앞선 조건을 유지한다. 라벨은 질문의 언어로 쓴다.',
        'Metric의 value에는 숫자를 문자열로 적고 단위는 unit에 적는다.',
        '출력은 SpecStream JSONL(한 줄에 JSON patch 하나)만 낸다. 설명 문장·코드 펜스 금지.',
      ],
    }),
    `데이터베이스 스키마:\n${await describeSchema()}`,
    `데이터의 뜻:\n${uiNotes.map((n) => `- ${n}`).join('\n')}`,
    `KPI 정의:\n${defs.map((d) => `- ${d}`).join('\n')}`,
    `위험 배치 = 아래 조건에 해당하는 배치(배치 위험 기준 중 하나라도 해당). "위험 배치 수"는 항상 이 조건으로 센다:\nWHERE ${batchRiskCondition(kpis)}`,
  ].join('\n\n');
};

const extractJsonl = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('{') && l.endsWith('}'))
    .join('\n');

export type ChatSpec = ReturnType<typeof compileSpecStream>;

export const generateUi = async (question: string, history: string[]): Promise<ChatSpec> => {
  const client = await getClient();
  const session = await client.createSession({
    model: env.GENERATIVE_UI_MODEL,
    onPermissionRequest: approveAll,
    tools: [
      defineTool('query_database', {
        description: '읽기 전용으로 SELECT 한 문장을 실행하고 최대 50행을 돌려준다.',
        parameters: z.object({ sql: z.string() }),
        handler: async ({ sql }: { sql: string }) => {
          try {
            return { rows: await runQuery(sql) };
          } catch (e) {
            return { error: e instanceof Error ? e.message : String(e) };
          }
        },
      }),
    ],
    availableTools: ['query_database'],
    systemMessage: { mode: 'replace', content: await buildSystem() },
  });
  try {
    const prior = history.length ? `앞선 질문:\n${history.map((h) => `- ${h}`).join('\n')}\n\n` : '';
    const reply = await session.sendAndWait({ prompt: `${prior}질문: ${question}` }, 90_000);
    const text = reply?.data.content ?? '';
    const spec = compileSpecStream(extractJsonl(text)) as unknown as {
      root?: string;
      elements?: Record<string, { type: string; props: Record<string, unknown> }>;
    };
    if (!spec.root || !spec.elements) throw new Error('답을 화면으로 바꾸지 못했습니다');
    for (const el of Object.values(spec.elements)) {
      if (!allowed.has(el.type)) throw new Error(`허용되지 않은 블록: ${el.type}`);
      if (el.type === 'DataTable') {
        el.props.query = saveQuery(cleanQuery(String(el.props.query)));
      }
    }
    const issues = validateSpec(spec as never);
    if (issues && 'valid' in issues && issues.valid === false) throw new Error('답의 형식이 올바르지 않습니다');
    return spec as ChatSpec;
  } finally {
    await session.disconnect();
  }
};
