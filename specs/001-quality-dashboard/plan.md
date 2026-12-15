# 계획: 생산 품질 대시보드

## 기술
Next.js 16.5.1 App Router + TypeScript, `@repo/ui`, pg 8.23.1, zod. DB postgres:17.12, Mock wiremock 3.13.2 (이미 `compose.yaml`에 있음).

## 데이터
- `db/init/001-schema.sql`: `production_batches`(batch_no 키, CSV 17열 + batch_no), `capa_actions`(id, batch_no FK, title, cause, action, owner, due_date, status, 시각), 읽기 전용 `app_readonly`.
- `db/init/002-load.sql`: COPY 후 행 순서로 batch_no 부여.

## Mock KPI API (`mocks/api/`)
`GET /kpi-definitions` → KPI 5개(`name`, `calc{op: avg|count|sum, column}`, `unit`, `aggregateRisk`, `batchRisk`; 기준이 없으면 `null`). 위험 기준은 제안값이며 Mock 파일에서만 바꾼다. 계산은 avg/count/sum만 허용하고 그 밖은 거부한다.

**두 가지 판정을 구분한다.**
- 집계 판정: 요약 화면의 KPI 카드. 전체 배치(또는 필터된 배치)의 평균·합계를 `aggregateRisk`와 비교.
- 배치 판정: 배치 한 건의 값을 `batchRisk`와 비교. 하나라도 넘으면 위험 배치(목록에 사유 표시).

데이터 분포(3,240행; 값은 구간에 고르게 퍼져 있음): DefectRate 0.50~5.00(평균 약 2.75), QualityScore 60~100(평균 약 80), DowntimePercentage 0~5(평균 약 2.5), SafetyIncidents 0~9 정수(0건은 9%뿐이라 "1건 이상"은 기준이 못 됨).

| KPI | 계산 | 단위 | 집계 위험 | 배치 위험 | 배치 중 해당 비율(약) |
|---|---|---|---|---|---|
| 평균 불량률 | 평균 DefectRate | 개/1,000개 | 평균 ≥ 3.0 | 값 ≥ 4.75 | 5% |
| 평균 품질점수 | 평균 QualityScore | 점 | 평균 < 75 | 값 < 62 | 5% |
| 평균 다운타임 | 평균 DowntimePercentage | % | 평균 ≥ 3.0 | 값 ≥ 4.75 | 5% |
| 안전사고 합계 | 합계 SafetyIncidents | 건 | 기준 없음(합계는 배치 수에 좌우) | 값 ≥ 9 | 11% |
| 생산량 합계 | 합계 ProductionVolume | 개 | 기준 없음 | 기준 없음 | – |
- 위험 배치 = 위 배치 기준 중 하나라도 해당(겹침 포함 약 25%, 약 800건; 구현 후 실제 수를 확인). DefectStatus는 쓰지 않는다.
- 현재 평균은 모두 집계 기준 안쪽이라 처음엔 카드가 정상으로 보이고, 필터한 목록의 평균에서 위험이 나타날 수 있다.

## 화면
`/` 요약(KPI 카드, 위험 배치 수), `/batches` 목록(페이지, 위험만 보기), `/batches/[batchNo]` 상세 + 시정조치 목록·등록·수정, 모든 화면 오른쪽 아래 챗봇(`proto-build/data-chat.md` 방식). 1280px·390px 폭 모두 확인.

## 소소한 결정
시정조치 삭제 없음, 챗봇은 읽기 전용 계정, 인증 없음.
