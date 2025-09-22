가정용 토양 습도 모니터링 — Spring Boot + Next.js
1) 목적/범위

목적: ESP32 → Spring Boot(API) → DB 저장 → Next.js(PWA)에서 현재값/24h 추세 표시.

범위(MVP):

수집 API(POST), 조회 API(최신/24시간)

DB 저장/인덱스

Next.js 대시보드(현재값 카드 + 간단 라인)

※ 제외: 사용자 로그인, 푸시 알림, 자동 보정/EMA, 30일 보존(후순위).

2) 시스템 구성도(요약)
ESP32 → Spring Boot(REST) → MySQL/H2 → Next.js(SWR 폴링)

3) 기술 스택
백엔드: Spring Boot 3.4.x, Java 17, Spring Web, Spring Data JPA, H2(로컬)/MySQL(운영)
프론트: Next.js(App Router) + Tailwind + SWR
배포: 백엔드(서버/Jar), 프론트(Vercel 또는 로컬)

4) API 설계 (Spring Boot)
4.1 수집(ingestion)

POST /api/sensors/soil

Request(JSON):
{ "deviceId": "pot-1", "moisture": 63, "ts": 1737356400000 }

ts는 선택(없으면 서버 시간)

Response: { "ok": true }

유효성:

deviceId 필수(1~64), moisture 0~100 정수

속도/보안(MVP): IP rate limit는 추후, CORS 허용

4.2 최신값

GET /api/sensors/soil/latest?deviceId=pot-1

Response: { "deviceId":"pot-1", "value":63, "ts":"2025-09-20T10:00:00Z" }

4.3 24시간 이력

GET /api/sensors/soil/history?deviceId=pot-1&range=24h

Response: { "deviceId":"pot-1", "points":[{"ts":..., "value":63}, ...] }

정렬: 오름차순(ts asc), 서버에서 5~10분 간격으로 샘플링(간단한 LIMIT/OFFSET 또는 GROUP BY 시간버킷은 추후)

5) 데이터 모델 (JPA/DDL 개념)
테이블: soil_reading

id BIGINT PK AUTO

device_id VARCHAR(64) INDEX

moisture TINYINT NOT NULL

ts TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP

인덱스: (device_id, ts DESC)

(필요 시 device 테이블은 후순위: 이름/메모 저장용)


6) 프론트엔드(Next.js) 연동 규약

환경변수: NEXT_PUBLIC_API_BASE_URL = http://localhost:8080

프론트에서 호출:

최신값: GET ${BASE_URL}/api/sensors/soil/latest?deviceId=pot-1

이력: GET ${BASE_URL}/api/sensors/soil/history?deviceId=pot-1&range=24h

SWR 폴링: 10~60초(임시 10초)

7) ESP32 송신 규약

엔드포인트: http://<SPRING_HOST>:8080/api/sensors/soil

헤더: Content-Type: application/json

바디: { "deviceId":"pot-1", "moisture":63, "ts": <ms optional> }

재시도: 10초 간격 3회 정도(MVP)


8) 환경/실행 포인트

로컬 DB:

빠른 시작: H2 (JPA Auto DDL)

운영/테스트: MySQL (DDL 스크립트 적용)

CORS: 프론트 도메인 허용(http://localhost:3000)

프로파일:

dev: H2, 콘솔 로그 SQL

prod: MySQL, 적절한 풀/인덱스

9) 우선순위/태스크

엔티티/리포지토리: soil_reading

컨트롤러: POST /soil, GET /latest, GET /history

CORS config(프론트 도메인 허용)

Next.js: 카드 UI + 24h 라인(SVG 또는 ECharts는 후순위)

SWR 폴링/상태 뱃지(≤30% Dry)


10) 간단한 품질 기준

POST 수집 → 200ms 내 처리(H2 기준)

최신/이력 API → 300ms 내 응답(샘플 200~300포인트)

프론트 첫 로드 ≤ 2s(로컬)

11) 확장 로드맵(선택)

다중 화분: deviceId 리스트 API + 카드 그리드

임계치 서버 관리 및 알림(이메일/푸시)

7d/30d 이력 + 다운샘플

자동 보정(EMA, p05/p95) — 후순위

- 실행 체크리스트(넣고 끝)

백엔드

POST /api/sensors/soil 수집

GET /api/sensors/soil/latest / history 조회

H2로 먼저 확인 → MySQL 전환

CORS 허용(http://localhost:3000)

프론트

.env.local → NEXT_PUBLIC_API_BASE_URL=http://localhost:8080

SWR로 최신값/24h 호출 → 카드+라인 표시

---------------------------------------------------
You are an expert Next.js + Tailwind architect.

Goal: Connect the Next.js frontend to a Spring Boot backend that provides soil moisture data.

Requirements:
- Use TypeScript, App Router, Tailwind, SWR.
- Read BASE_URL from NEXT_PUBLIC_API_BASE_URL.
- Endpoints to call:
  - GET ${BASE_URL}/api/sensors/soil/latest?deviceId=pot-1
  - GET ${BASE_URL}/api/sensors/soil/history?deviceId=pot-1&range=24h
- UI: A card showing current moisture %, status badge (OK/Dry when <=30%), updated time, and a simple inline SVG sparkline for last 24h.
- Keep code minimal, no heavy chart libraries, no complex state.
- Provide small utils for time formatting and classification.
- Add support for multiple pots (pot-1, pot-2) by mapping over IDs.

Deliverables:
- Minimal components and hooks to fetch/render the data.
- Clean Tailwind layout.
