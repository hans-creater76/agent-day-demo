# 계획: 생산 품질 대시보드

## 기술
Next.js 16.5.1 App Router + TypeScript, `@repo/ui`, pg 8.23.1, zod. DB postgres:17.12, Mock wiremock 3.13.2 (이미 `compose.yaml`에 있음).

## 데이터
- `db/init/001-schema.sql`: `production_batches`(batch_no 키, CSV 17열 + batch_no), `capa_actions`(id, batch_no FK, title, cause, action, owner, due_date, status, 시각), 읽기 전용 `app_readonly`.
- `db/init/002-load.sql`: COPY 후 행 순서로 batch_no 부여.

## Mock KPI API (`mocks/api/`)
`GET /kpi-definitions` → KPI 5개. 위험 기준은 제안값이며 Mock에서 바꿀 수 있다.
| KPI | 계산 | 단위 | 합계 위험 | 배치 위험 |
|---|---|---|---|---|
| 평균 불량률 | 평균 DefectRate | 개/1,000개 | 적재 후 데이터 분포로 정함 | 같음 |
| 평균 품질점수 | 평균 QualityScore | 점 | 낮을수록 위험 | 같음 |
| 평균 다운타임 | 평균 DowntimePercentage | % | 높을수록 위험 | 같음 |
| 안전사고 합계 | 합계 SafetyIncidents | 건 | 기준 없음 | 1건 이상 |
| 생산량 합계 | 합계 ProductionVolume | 개 | 기준 없음 | 기준 없음 |
정확한 숫자는 데이터 분포(상위/하위 10% 부근)로 정하고 구현 때 이 표와 `docs/DOMAIN.md`에 적는다. 계산은 avg/count/sum만 허용하고 그 밖은 거부한다.

## 화면
`/` 요약(KPI 카드, 위험 배치 수), `/batches` 목록(페이지, 위험만 보기), `/batches/[batchNo]` 상세 + 시정조치 목록·등록·수정, 모든 화면 오른쪽 아래 챗봇(`proto-build/data-chat.md` 방식). 1280px·390px 폭 모두 확인.

## 소소한 결정
시정조치 삭제 없음, 챗봇은 읽기 전용 계정, 인증 없음.
