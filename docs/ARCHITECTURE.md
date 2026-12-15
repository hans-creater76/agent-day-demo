# 구성

## 스택
- Next.js(App Router) + TypeScript, 화면은 `ui/` 디자인 라이브러리(`@repo/ui`)
- yarn workspaces: `app/`, `ui/`

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 데이터 파일(시작할 때 DB로 적재) |
| `db/init/` | DB 테이블 정의·적재 SQL |
| `mocks/api/` | WireMock 매핑(외부 API mock) |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | mock DB | |
| api | wiremock/wiremock:3.13.2 | 8080 | mock 외부 API | |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | postgres://app:app@localhost:5432/app | DB |
| API_BASE_URL | http://localhost:8080 | 외부 API |

## 이번 요청의 구성
- 테이블: `production_batches`(CSV 3,240행 + `batch_no`), `capa_actions`(시정조치). 챗봇은 읽기 전용 계정 `app_readonly`로 두 테이블만 읽는다.
- Mock: `GET {API_BASE_URL}/kpi-definitions`(WireMock, `mocks/api/`)가 KPI 정의를 준다. 나중에 실제 사내 품질 기준 시스템 API로 바꾼다.
- 챗봇 모델은 Codespace의 Copilot 토큰을 쓴다(다른 키 없음).
- 지금은 mock, 나중에 실제: KPI API(mock → 사내 API), 로그인 없음(→ 사내 로그인).

## 실행
`bash scripts/demo.sh` → 포트 3000
