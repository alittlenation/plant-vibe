# Plant Vibe - 토양 습도 모니터링 PWA

가정용 토양 습도를 실시간으로 모니터링하는 PWA(Progressive Web App) 프로젝트입니다.

## 프로젝트 구조

```
plant-vibe/
├── backend/          # Spring Boot 백엔드
│   ├── src/main/java/com/plantvibe/
│   │   ├── entity/       # JPA 엔티티
│   │   ├── repository/   # 데이터 접근 계층
│   │   ├── dto/         # 데이터 전송 객체
│   │   └── controller/  # REST API 컨트롤러
│   └── src/main/resources/
│       └── application.yml
└── frontend/         # Next.js PWA 프론트엔드
    ├── src/
    │   ├── app/         # App Router 페이지
    │   ├── components/  # React 컴포넌트
    │   ├── hooks/       # 커스텀 훅
    │   └── lib/         # 유틸리티 및 API
    └── public/          # 정적 파일
```

## 기술 스택

### 백엔드
- **Spring Boot 3.4.x** - Java 17 기반
- **Spring Data JPA** - 데이터 접근 계층
- **H2 Database** - 개발용 인메모리 DB
- **MySQL** - 운영용 데이터베이스

### 프론트엔드
- **Next.js 14** - App Router, TypeScript
- **Tailwind CSS** - 스타일링
- **SWR** - 데이터 페칭 및 캐싱
- **PWA** - 오프라인 지원, 홈 화면 설치

## API 엔드포인트

### 데이터 수집
```
POST /api/sensors/soil
Content-Type: application/json

{
  "deviceId": "pot-1",
  "moisture": 63,
  "ts": 1737356400000  // 선택사항
}
```

### 최신 데이터 조회
```
GET /api/sensors/soil/latest?deviceId=pot-1

Response:
{
  "deviceId": "pot-1",
  "value": 63,
  "ts": "2025-09-20T10:00:00Z"
}
```

### 히스토리 조회
```
GET /api/sensors/soil/history?deviceId=pot-1&range=24h

Response:
{
  "deviceId": "pot-1",
  "points": [
    {"ts": "2025-09-20T10:00:00Z", "value": 63},
    ...
  ]
}
```

## 실행 방법

### 백엔드 실행
```bash
cd backend
./mvnw spring-boot:run
```
- 서버: http://localhost:8080
- H2 콘솔: http://localhost:8080/h2-console

### 프론트엔드 실행
```bash
cd frontend
npm run dev
```
- 앱: http://localhost:3000

## 환경 설정

### 백엔드
- `application.yml` - 개발 환경 (H2)
- `application-prod.yml` - 운영 환경 (MySQL)

### 프론트엔드
- `.env.local` 파일 생성 후 `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080` 설정

## 주요 기능

- ✅ 실시간 토양 습도 모니터링
- ✅ 24시간 히스토리 그래프 (스파크라인)
- ✅ 습도 상태 표시 (OK/DRY/WARNING)
- ✅ 자동 새로고침 (10초 간격)
- ✅ PWA 지원 (홈 화면 설치)
- ✅ 반응형 디자인
- ✅ 오프라인 캐싱

## 다음 단계

1. 사용자 인증 시스템
2. 센서 등록 및 관리
3. 임계치 설정 및 알림
4. 자동 보정 기능
5. 30일 데이터 보존





