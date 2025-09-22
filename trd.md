# TRD: 가정용 토양 습도 모니터링 PWA (ESP32 + Next.js + Supabase + Web Push)

## 1. 문서 목적/범위
- 목적: ESP32 기반 토양 습도 센서가 업로드하는 데이터를 수집·저장·가공하여 PWA에서 실시간에 가까운 모니터링, 임계치 알림, 30일 추세 분석을 제공하는 MVP를 12주 내 출시하기 위한 결정론적 기술요구사항 정의.
- 범위:
  - 센서→클라우드: HTTPS REST 수집 엔드포인트(Next.js API) 및 장치 인증.
  - 백엔드: 데이터 저장/가공(30일 보존), 임계치 판정/알림, 자동 보정.
  - 프론트엔드(PWA): 가입/로그인, 센서 등록/관리, 대시보드, 상세 그래프, 임계치 설정, 알림 센터, 오프라인 보기.
  - 알림: 웹 푸시(VAPID) 기반 즉시 알림(+반복 알림 옵션).
- 비범위(초기): 자동 급수 제어, 센서 공유, 식물 종별 DB, 30일 초과 아카이브.

## 2. 기술 스택
- 프론트엔드: Next.js 14 (App Router), TypeScript, React 18, TanStack Query, Tailwind CSS, react-chartjs-2(Chart.js)
- 백엔드: Next.js API Routes/Route Handlers, TypeScript, Prisma ORM
- 데이터베이스: Supabase(PostgreSQL). 모든 DB 통신은 Next.js 서버에서만 수행.
- 인증(사용자): NextAuth.js(Credentials Provider, 세션 쿠키), argon2id 해시
- 캐시/오프라인: next-pwa(Workbox), IndexedDB(react-query-persist-client)
- 알림: Web Push API(VAPID), web-push 라이브러리(서버), Service Worker(클라이언트)
- 배포: Vercel(웹/서버리스), Vercel Cron(스케줄링)
- 관측성: Vercel Analytics, Sentry(선택)
- 하드웨어(센서): ESP32, HTTP(S) REST POST, JSON 페이로드

결정 사항:
- Firebase 미사용. 웹 푸시는 표준 Web Push(VAPID)로 구현(클라이언트의 Firebase SDK 직접 통신 회피).
- Supabase는 오직 Next.js 서버에서 접근(규정 준수).

## 3. 시스템 아키텍처
- ESP32 → HTTPS → Next.js Ingestion API → DB 저장(Postgres) → 실시간 판정/알림 트리거 → 프론트엔드 PWA 폴링(1–5분)로 최신 상태 반영.
- 백엔드 구성 요소:
  - 장치 등록/클레임 서비스
  - 수집(ingestion) 파이프라인(유효성 검사 → 스무딩 → 보정 → 상태 산출 → 저장)
  - 임계치 판정/알림 엔진(즉시 및 반복)
  - 조회 API(대시보드/차트/알림 센터)
  - 보정 상태 관리
  - 데이터 보존/정리(30일) Cron
- 프론트엔드 구성 요소:
  - 인증/온보딩
  - 센서 등록/관리 UI
  - 대시보드(카드)
  - 상세 그래프(24h/7d/30d)
  - 임계치/새로고침 주기/조용한 시간 설정
  - 알림 센터
  - PWA 설치/오프라인

## 4. 프로젝트 폴더 구조
- /
  - .env
  - package.json
  - next.config.js
  - public/
    - icons/* (PWA 아이콘)
    - manifest.json
  - prisma/
    - schema.prisma
    - migrations/
  - src/
    - app/
      - (marketing)/page.tsx
      - login/page.tsx
      - signup/page.tsx
      - dashboard/page.tsx
      - sensors/[sensorId]/page.tsx
      - settings/page.tsx
      - alerts/page.tsx
      - api/
        - ingestion/route.ts
        - sensors/claim/route.ts
        - sensors/[sensorId]/threshold/route.ts
        - sensors/[sensorId]/readings/route.ts
        - sensors/[sensorId]/status/route.ts
        - alerts/route.ts
        - export/route.ts
        - push/subscribe/route.ts
      - layout.tsx
      - globals.css
    - components/
      - auth/*
      - dashboard/*
      - charts/*
      - sensors/*
      - alerts/*
      - settings/*
      - common/*
    - lib/
      - db.ts (Prisma client)
      - auth.ts (NextAuth config)
      - validation.ts (zod 스키마)
      - ingestion.ts (스무딩/보정/상태 로직)
      - thresholds.ts
      - alerts.ts (알림 엔진)
      - webpush.ts (VAPID)
      - caching.ts (PWA 캐시 전략 구성)
      - downsample.ts
      - time.ts (UTC/현지 변환)
      - rateLimit.ts
    - styles/*
    - workers/
      - service-worker.js (next-pwa 생성 산출물 경로에 맞춤)
    - jobs/
      - cleanup.ts (데이터 보존)
      - repeatAlerts.ts (반복 알림)
  - tests/
    - api/*
    - lib/*
    - e2e/*

## 5. 데이터 모델(스키마)
- users
  - id (uuid, PK)
  - email (unique, indexed)
  - password_hash
  - display_name
  - created_at
- sessions (NextAuth 표준)
- devices
  - id (uuid, PK)
  - device_code (string, unique, 표시/클레임용)
  - device_secret_hash (string) — 장치 인증용 공유키 해시
  - owner_user_id (uuid, FK→users, nullable until claimed)
  - name (string)
  - location (string)
  - plant_note (text)
  - max_sampling_interval_sec (int, 기본 300)
  - calibration_state (enum: pending, learning, calibrated, re_calibrate_recommended)
  - calibration_started_at (timestamptz)
  - calibration_completed_at (timestamptz)
  - last_seen_at (timestamptz, indexed)
  - last_value_percent (numeric(5,2))
  - battery_mv (int)
  - firmware_version (string)
  - created_at
- device_claims
  - id (uuid, PK)
  - device_id (FK)
  - claim_code (string, unique)
  - claimed_by (FK→users, nullable)
  - claimed_at (timestamptz, nullable)
  - expires_at (timestamptz)
- readings
  - id (bigserial, PK)
  - device_id (FK, indexed)
  - ts (timestamptz, indexed, default from device or server receive time)
  - moisture_raw (int)
  - temperature_c (numeric(5,2), nullable)
  - battery_mv (int, nullable)
  - moisture_percent (numeric(5,2)) — 보정 후 0–100
  - status (enum: ok, caution, alert, disconnected)
  - smoothed_percent (numeric(5,2))
  - created_at (ingest 시각)
  - composite index: (device_id, ts DESC)
- thresholds
  - id (uuid, PK)
  - device_id (FK unique)
  - threshold_percent (numeric(5,2), default 30.00)
  - hysteresis_percent (numeric(4,2), default 2.00)
  - dwell_sec_below (int, default 60) — 임계 하회 지속시간
  - notify_repeat_hours (int, default 2)
  - quiet_hours_start (int 0–23, nullable)
  - quiet_hours_end (int 0–23, nullable)
  - precision_decimals (int 0–1, default 0)
  - refresh_interval_sec (int 60–300, default 120)
  - updated_at
- alerts
  - id (uuid, PK)
  - device_id (FK, indexed)
  - kind (enum: threshold_breach, recovery)
  - started_at (timestamptz)
  - ended_at (timestamptz, nullable)
  - last_notified_at (timestamptz, nullable)
  - message (text)
  - value_percent (numeric(5,2))
- push_subscriptions
  - id (uuid, PK)
  - user_id (FK→users, indexed)
  - endpoint (text, unique)
  - p256dh (text)
  - auth (text)
  - created_at
  - disabled (boolean, default false)
- calibration_profiles
  - id (uuid, PK)
  - device_id (FK unique)
  - window_hours (int, default 24)
  - p05_value (numeric) — 5백분위수(건조 기준)
  - p95_value (numeric) — 95백분위수(습윤 기준)
  - updated_at

인덱스/성능:
- readings(device_id, ts DESC) 커버링 인덱스
- alerts(device_id, started_at DESC)
- devices(owner_user_id, last_seen_at DESC)
- 30일 데이터 보존: cleanup job에서 30일 초과 readings/alerts 롤오프

## 6. API 설계(서버 사이드 전용)
모든 응답은 JSON, 시간은 UTC ISO8601.

공통 보안:
- 사용자 API: 세션 쿠키 기반(NextAuth)
- 장치 수집 API: Authorization: Bearer {device_secret} 또는 HMAC-SHA256 서명. MVP는 Bearer 비밀키 방식 채택. 비밀키는 server에 해시 저장 및 상수 시간 비교.
- 속도 제한: per-device IP 및 per-user API 키 레이트 리미트 적용.

1) 장치 수집
- POST /api/ingestion
  - 헤더: Authorization: Bearer {device_secret}
  - 바디: { device_code, ts(optional), moisture_raw, battery_mv(optional), temperature_c(optional), firmware_version(optional) }
  - 처리: 장치 인증 → 유효성 검사 → 스무딩 → 보정→ 상태 산출 → readings 저장 → devices 상태 업데이트 → 임계치 판정/알림 트리거
  - 응답: { accepted: true, status, smoothed_percent, calibrated_percent, next_report_hint_sec }

2) 장치 클레임(사용자)
- POST /api/sensors/claim
  - 인증: 사용자
  - 바디: { device_code, claim_code, name, location, plant_note }
  - 처리: 미소유 장치 검증 → 사용자로 소유자 설정 → thresholds 기본값 생성 → calibration_state=learning 시작
  - 응답: { device_id }

3) 센서 관리/조회
- GET /api/sensors (쿼리: sort, filter)
- PATCH /api/sensors/{sensorId} (name/location/plant_note 변경)
- DELETE /api/sensors/{sensorId} (확인 절차 필수)

4) 현재 상태/대시보드
- GET /api/sensors/{sensorId}/status
  - 응답: { last_value_percent, status, last_seen_at, battery_mv, calibration_state }
- GET /api/sensors/summary
  - 응답: 센서 카드 리스트(최대 20개) — 현재값, 상태, 마지막 동기화 시간

5) 읽기/그래프
- GET /api/sensors/{sensorId}/readings?range=24h|7d|30d
  - 서버측 down-sample 적용(최대 2,000 포인트), 임계치/이상구간 마커 포함
  - 응답: { points: [{ts, value, status}], threshold }

6) 임계치/설정
- GET /api/sensors/{sensorId}/threshold
- PATCH /api/sensors/{sensorId}/threshold
  - 필드: threshold_percent, hysteresis_percent, dwell_sec_below, notify_repeat_hours, quiet_hours_start/end, precision_decimals, refresh_interval_sec

7) 알림 센터
- GET /api/alerts?range=30d&sensorId=optional&status=optional
- POST /api/alerts/acknowledge (선택: 필요 시 읽음 처리)

8) 웹 푸시 구독
- POST /api/push/subscribe
  - 바디: { endpoint, keys: { p256dh, auth } }
  - 처리: upsert 구독 정보 저장
- 서버 푸시 전송은 내부 모듈(webpush.ts)에서 호출

9) 데이터 내보내기
- POST /api/export
  - 바디: { sensorId, range: 7d|30d }
  - 응답: CSV 파일 스트림(10초 내 시작)

## 7. 처리 로직(결정 규칙)
스무딩(노이즈 완화):
- 입력: 최근 5분 내 수집된 최대 5개 smoothed_percent 후보
- 알고리즘: 지수이동평균(EMA), α=0.3
- 출력: smoothed_percent

자동 보정(24시간 학습):
- learning 기간: 최초 클레임 시점~24시간. 상태 배지 “보정 중/신뢰도 낮음”.
- 보정 프로파일:
  - p05_value = 24시간 내 moisture_raw의 5백분위수
  - p95_value = 24시간 내 moisture_raw의 95백분위수
  - 보정 완료 조건: 표본 수 ≥ 50, 관측 기간 ≥ 24h
- 보정식:
  - denom = max(10, p95_value - p05_value)
  - calibrated_percent = clamp( (moisture_raw - p05_value) / denom * 100, 0, 100 )
- 재보정 권장:
  - 최근 7일간 p05/p95 편차가 20% 초과 또는 임계치 위반 빈발 시 상태 “재보정 권장”

상태 산출:
- thresholds.threshold_percent = T, hysteresis = H
- breach 조건: smoothed_percent < T (지속 dwell_sec_below 초)
- recovery 조건: smoothed_percent >= (T + H)
- 상태: ok/caution/alert
  - caution: smoothed_percent ∈ [T, T+H) 또는 마지막 동기화 > 5분
  - alert: breach 성립 또는 마지막 동기화 > 10분 시 “연결 지연” 별도 표시

알림 정책:
- 임계 위반 발생 시 즉시(≤1분) 웹 푸시 + 앱 내 배너 생성
- 반복 알림: breach 해제(recovery) 전까지 notify_repeat_hours 간격(기본 2h), 조용한 시간에는 푸시 미발송(앱 내 배너만)
- 사용자가 푸시 권한 거절 시: 앱 내 안내 및 브라우저 설정 유도 표시

새로고침 주기:
- 사용자 설정 60–300초(기본 120초). 변경 즉시 다음 사이클부터 반영

데이터 보존:
- readings, alerts 30일 초과 삭제(일 1회 Cron)

## 8. PWA/오프라인
- next-pwa로 앱 셸 프리캐시, 런타임 캐시:
  - API GET(/api/sensors/summary, /status, /readings): Stale-While-Revalidate, 캐시 5분
  - 정적 자산: Cache First
- 오프라인 배너와 마지막 동기화 시각 표시
- IndexedDB에 마지막 조회 데이터 저장(TanStack Query persist)
- 온라인 복귀 시 10초 내 자동 동기화 재개

## 9. 보안
- 전송: HTTPS/TLS 강제
- 사용자 비밀번호: argon2id(메모리-하드닝) 해시, 최소 8자/숫자+문자
- 로그인 실패 5회/5분 잠금, 감사 로그
- 세션: HTTP-only, Secure, SameSite=Lax
- 장치 인증: device_secret 해시 저장, Bearer 비교 시 타이밍 공격 방지
- RLS는 미사용(Next.js 서버 전용 접근), DB 최소 권한 서비스 계정
- 입력 검증: zod 스키마, 범위/단위 체크
- 레이트 리미트: IP+디바이스/사용자 기준
- 개인정보: 이메일/표시명 최소 수집, 개인정보 처리 고지

## 10. 성능/확장성
- 대시보드 최초 로드 ≤ 2초: summary API 응답 ≤ 300ms, 20개 센서 카드 렌더링 최적화
- 그래프 30일 ≤ 2초: 서버 down-sampling(균등 버킷) 및 GZIP
- 알림 전달 성공률 ≥95%, 평균 지연 ≤60초: ingestion 처리+푸시 전송 경로 최적화
- 데이터량: 센서당 1–5분 업로드 가정. 인덱싱으로 조회 O(log n). 정리 작업으로 30일 유지

## 11. 테스트/검증 기준
- 인증
  - 잘못된 자격증명 5회 → 5분 제한, 오류 메시지 표시
  - 로그인 성공 시 대시보드 이동
- 센서 등록
  - 유효한 device_code/claim_code 입력 후 ≤10초 내 등록 완료
  - 20개 센서 목록 1초 내 스크롤 가능
- 대시보드
  - 새로고침 주기 변경 시 다음 사이클 반영
  - 마지막 동기화 >10분 시 “연결 지연” 표시
- 그래프
  - 24h/7d/30d 전환 시 2초 내 렌더링
  - 임계 하회 구간 음영 처리
- 알림
  - breach 발생 후 ≤60초 내 푸시/배너 표시
  - 반복 알림 2h 간격, 조용한 시간 우회
- 보정
  - 클레임 후 24h 내 보정 완료, 학습 중 “신뢰도 낮음” 배지
  - 재보정 트리거 시 1분 내 “보정 중”
- 오프라인
  - 오프라인 상태에서 캐시된 대시보드/상세 접근 가능
  - 온라인 복귀 10초 내 동기화
- 데이터 내보내기
  - 30일 요청 시 10초 내 다운로드 시작

## 12. 작업 분해(원자적) 및 우선순위/의존성
Must (M), Should (S), Could (C)

1) 리포지토리/CI 설정 (M)
- Vercel 프로젝트, 환경변수 템플릿, Sentry(옵션)

2) DB/Prisma 스키마 정의 및 마이그레이션 (M)
- users/sessions/devices/device_claims/readings/thresholds/alerts/push_subscriptions/calibration_profiles
- 의존성: 없음

3) 인증 백엔드(NextAuth + Credentials) (M)
- 비밀번호 정책/락아웃, 세션 쿠키
- 의존성: 2

4) 기본 UI/라우팅/가드 (M)
- 로그인/가입/대시보드 프레임
- 의존성: 3

5) 장치 클레임 API/화면 (M)
- QR/코드 입력 → 장치 소유/기본 임계치 생성/보정 시작
- 의존성: 2,3,4

6) Ingestion API/파이프라인(v1) (M)
- 장치 인증, 유효성검사, 저장
- 의존성: 2

7) 스무딩/보정/상태 로직 (M)
- ingestion 통합, devices 상태 업데이트
- 의존성: 6

8) 임계치 판정/즉시 알림(Web Push 등록/전송) (M)
- 푸시 구독 API, VAPID 키, 즉시 전송
- 의존성: 2,6,7

9) 대시보드 요약 API/UI (M)
- 카드: 값/상태/마지막 동기화/색상
- 의존성: 6,7

10) 상세 그래프 API(Down-sampling)/UI (M)
- 24h/7d/30d, 툴팁/임계 하이라이트
- 의존성: 2,6,7

11) 사용자 설정(새로고침 주기/정밀도) (S)
- thresholds 연결 필드 반영
- 의존성: 2,9

12) 알림 센터(목록/필터/탭 이동) (S)
- alerts 조회/링크
- 의존성: 8,10

13) 오프라인(PWA/캐시/배너) (S)
- next-pwa, 캐시 정책, 오프라인 UI
- 의존성: 4,9,10

14) 반복 알림/조용한 시간/Cron (S)
- repeatAlerts job, quiet hours 로직
- 의존성: 8

15) 데이터 정리(30일 보존) Cron (M)
- cleanup job
- 의존성: 2

16) 센서 관리(이름/메모/정렬/필터/삭제) (M)
- API/UX
- 의존성: 5,9

17) 도움말/온보딩 튜토리얼 (C)
- 첫 로그인 가이드
- 의존성: 4,5,9

18) 데이터 내보내기 CSV (C)
- 7/30일 범위
- 의존성: 2,10

## 13. ESP32 장치 명세(서버 연동)
- 서버 엔드포인트: POST https://{domain}/api/ingestion
- 인증: Authorization: Bearer {device_secret}
- 페이로드 스펙:
  - device_code: 영문대문자+숫자 10–16자
  - ts: 선택(UTC ms/ISO). 미포함 시 서버 수신 시각 사용
  - moisture_raw: 정수(0–4095 등 ADC 범위)
  - battery_mv: 선택(정수)
  - temperature_c: 선택(소수)
  - firmware_version: 선택
- 응답: next_report_hint_sec 제공(기본 60–300초)
- 전송 실패 시: 지수 백오프(최대 5분), 배치 전송 금지(포인트 단건 전송 권장)
- 초기설정: 장치 출고 시 device_code/claim_code/device_secret 사전 프로비저닝. 사용자는 장치 포털(ESP32 AP)로 Wi-Fi SSID/PW와 서버 베이스 URL 설정.
- 시간 동기: NTP 필수 권장

## 14. UI/UX 요구 요약(구현 표준)
- 대시보드 카드 색상: 정상=녹색, 주의=주황, 경고=빨강
- 마지막 동기화 타임스탬프 상대 표기(예: 2분 전)
- 상태 배지: “보정 중/완료/재보정 권장”
- 새로고침 인디케이터 및 다음 새로고침 카운트다운
- 접근성: 대비/키보드 내비/색각 팔레트 지원
- 지역화: 한국어, 날짜/숫자 로캘

## 15. 배포/환경 변수
- NODE_ENV
- DATABASE_URL (Supabase Postgres)
- NEXTAUTH_SECRET
- VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT(mailto:)
- RATE_LIMIT_* (토큰 버킷 파라미터)
- CSV_EXPORT_ROW_LIMIT (가드)

## 16. 모듈 인터페이스(요약)
- lib/ingestion.ts
  - validateReading(input) → result|error
  - smooth(prev, current) → smoothed
  - calibrate(profile, raw) → percent
  - deriveStatus(thresholds, smoothed, lastSeen) → status
- lib/thresholds.ts
  - getThresholds(deviceId) → thresholds
  - updateThresholds(deviceId, patch) → thresholds
- lib/alerts.ts
  - evaluateAndUpsertAlert(deviceId, status, value) → alertEvent|null
  - notifyIfNeeded(alertEvent) → void
  - scheduleRepeats() → void
- lib/webpush.ts
  - sendToUser(userId, payload) → deliveryResult[]
- lib/downsample.ts
  - bucketize(points, maxPoints) → downsampled
- lib/time.ts
  - nowUTC(), toUserLocal(ts, user) → ts

각 함수는 입력·출력 타입 명확화, 예외 처리 표준화(Result 패턴) 준수.

## 17. 관측성/로그
- 구조화 로그(JSON): requestId, userId/deviceId, latency_ms, status
- 주요 이벤트: ingestion, alert_breach, alert_recovery, push_sent, push_fail
- 대시보드: 오류율, 알림 지연, 동기화 지연 비율

## 18. 위험/대응
- 센서 잡음 → EMA 스무딩, 히스테리시스, dwell 적용
- 푸시 권한 거절 → 앱 내 배너 대체, 권한 재요청 UX
- 네트워크 지연 → 오프라인 캐시, “연결 지연” 표시
- 30일 그래프 성능 → 서버 down-sampling, 인덱스 최적화
- 보정 부정확 → p05/p95 기반, 재보정 권장 로직

## 19. 수용 기준 매핑(핵심)
- 데이터 최신성: 폴링 주기(1–5분)로 대시보드 반영, 10분 지연 시 경고 뱃지
- 알림: breach 후 ≤1분 내 표시/전송, 반복 2h
- 그래프: 30일 2초 내 렌더, 임계 하회 음영
- 보정: 설치 24h 내 완료, 상태 배지
- 오프라인: 캐시 표시, 온라인 복귀 10초 내 동기화

## 20. 마이그레이션/릴리스 계획
- Dev → Staging → Prod 분리, 시드 데이터(모의 장치)
- 장치 시험: 테스트 device_secret/코드 발급, 시뮬레이터로 1–5분 업로드
- 베타 주간: 로깅/메트릭 점검, 알림 성공률/지연 튜닝
- GA: 문서화(FAQ/가이드), 운영 체크리스트(키 롤오버, 백업, 모니터링)

## 21. 결정 체크리스트(개발자가 자율 판단 가능하도록)
- 서버에서만 DB/푸시 통신(클라이언트 직접 DB 접근 금지) — 충족
- 수집 API 인증 실패/속도 제한/유효성 검사 — 구현 시 테스트 케이스 필수
- 스무딩/보정/상태/알림 로직은 단위 테스트로 기준값 검증
- down-sampling 결과 포인트 수 상한 준수(≤2,000)
- 30일 보존 Cron 정상 동작(테스트: 인위적 만료 데이터 삭제)
- 조용한 시간 로직: 로컬 시간대 적용 여부 검증(사용자 로캘 기준)