// 챗봇이 데이터의 뜻을 알도록 docs/DOMAIN.md의 규칙을 한 줄씩 옮긴 것.
export const uiNotes: string[] = [
  'production_batches 한 행이 배치 하나이고 batch_no는 B-0001~B-3240이다.',
  'defect_rate는 %가 아니라 1,000개당 불량 개수다. 값을 그대로 쓰고 단위는 "개/1,000개"로 적는다.',
  'defect_status 열은 사용하지 않는다. 답에 쓰지 않는다.',
  'quality_score는 점, downtime_percentage는 %, safety_incidents는 건, production_volume은 개다.',
  '위험 배치·집계 위험의 기준은 KPI 정의 API가 주며, 아래 "KPI 정의" 줄을 따른다.',
  'capa_actions는 시정조치(CAPA)다. status는 열림 → 진행 중 → 완료. batch_no로 production_batches와 연결된다.',
  '조회만 한다. 데이터를 바꾸거나 시정조치를 등록하라는 요청은 화면(배치 상세)에서 하라고 안내한다.',
  '계산은 평균(avg)·개수(count)·합계(sum)만 쓴다.',
];
