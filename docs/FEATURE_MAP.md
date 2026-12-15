# 기능 지도

| ID | 사람이 하는 일 | 화면 | 읽는 데이터 | 쓰는 데이터 |
|---|---|---|---|---|
| F-01 | 품질 현황 요약(KPI 카드)을 본다 | `/` | Mock 품질기준 API의 KPI 정의, `production_batches` | 없음 |
| F-02 | 배치 목록을 보고 위험 배치만 걸러 찾는다 | `/batches` | `production_batches`, KPI 정의, `capa_actions`(건수) | 없음 |
| F-03 | 배치에 시정조치를 등록·수정한다 | `/batches/[batchNo]` | `capa_actions` | `capa_actions` |
| F-04 | 챗봇에 물어 표·숫자로 답을 받는다(오른쪽 아래, 모든 화면) | 모든 화면 | `production_batches`, `capa_actions`(읽기 전용 계정) | 없음 |
