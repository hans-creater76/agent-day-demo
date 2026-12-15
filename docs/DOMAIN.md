# 도메인

## 사람(역할)
- 제조 현업 담당자: 생산 품질을 보고 문제 배치에 시정조치를 남긴다. 누구나 등록·수정할 수 있다(로그인 없음). — Q-001 답 6 (2026-12-15)

## 대상과 상태
- 배치: 파일 한 줄 = 배치 하나. 열: ProductionVolume, ProductionCost, SupplierQuality, DeliveryDelay, DefectRate, QualityScore, MaintenanceHours, DowntimePercentage, InventoryTurnover, StockoutRate, WorkerProductivity, SafetyIncidents, EnergyConsumption, EnergyEfficiency, AdditiveProcessTime, AdditiveMaterialCost, DefectStatus (manufacturing_defect_dataset.csv, 3,240행)
- 시정조치(CAPA): 배치 번호, 제목, 원인, 조치 내용, 담당자, 기한, 상태. 상태: 열림 → 진행 중 → 완료. — Q-001 답 5 (제안한 항목과 상태)
- KPI 정의: 이름·계산 방식(평균/개수/합계)·단위·위험 기준. Mock 품질기준 API에서 받는다.

## 규칙
- 배치 번호는 행 순서대로 B-0001~B-3240. — Q-001 답 1
- DefectRate는 %가 아니라 1,000개당 개수이며 값을 그대로 쓴다. — 요청(2026-12-15), Q-001 답 2
- DefectStatus는 사용하지 않는다(적재는 하되 계산·화면에 쓰지 않음). — Q-001 답 3
- KPI는 평균·개수·합계만 계산한다. 화면·KPI·챗봇 모두 DB 값으로 계산. — 요청(2026-12-15)
- KPI(제안, Q-001 답 4): 평균 불량률(개/1,000개), 평균 품질점수(점), 평균 다운타임(%), 안전사고 합계(건), 생산량 합계(개). 위험 기준값은 Mock API가 정한다(설계 제안값, `specs/001-quality-dashboard/plan.md`).
- 위험 기준은 둘로 나눈다. — Q-002 답 (2026-12-15)
  - 집계 위험(요약 카드): 평균 불량률 ≥ 3.0, 평균 품질점수 < 75, 평균 다운타임 ≥ 3.0. 안전사고·생산량 합계는 기준 없음.
  - 배치 위험(개별 배치): 불량률 ≥ 4.75, 품질점수 < 62, 다운타임 ≥ 4.75, 안전사고 ≥ 9. 생산량은 기준 없음.
  - 숫자는 데이터 분포(`plan.md`)에서 정한 제안값이며 Mock API가 낸다.
- 위험 배치: 배치 위험 기준을 하나라도 넘은 배치.
- 챗봇은 생산 데이터와 시정조치를 조회만 한다. — Q-001 답 7
- 이번에 하지 않음: 사내 로그인 연동, 이메일 발송, 엑셀 다운로드. — 요청(2026-12-15)

## 흐름
1. 요약 화면에서 KPI와 위험 배치 수를 본다.
2. 배치 목록에서 위험 배치만 걸러 찾는다.
3. 위험 배치를 열어 시정조치를 등록하고, 이후 상태·내용을 수정한다.
4. 어느 화면에서나 챗봇에 데이터를 물어 표·숫자로 답을 받는다.

## Sources
- 요청 "생산 품질 대시보드를 만들어 줘…" (2026-12-15)
- manufacturing_defect_dataset.csv (2026-12-15, `data/`로 옮김)
- Q-001 답 (2026-12-15)
- Q-002 답 (2026-12-15)
