# K-BIO AI Global Sourcing Platform 🧬

본 프로젝트는 **인공지능(AI) 기반 효능 벡터 매칭 및 자동 규제 필터링** 기술이 적용된 글로벌 기능성 바이오 원료 소싱 플랫폼입니다.

**AlgoShield Edge-First 보안 아키텍처**가 적용되어 특허 알고리즘(제2026-XXXXXX호)의 클라이언트 유출을 원천 차단합니다.

## 🏗 Directory Structure (디렉토리 구조)

```
k-bio-ai-platform/
├── .env.local                 # 환경 변수 (Supabase API Key 등 - 깃허브 업로드 금지)
├── README.md                  # 프로젝트 개요 및 빌드 가이드
├── USER_MANUAL.md             # 사용자 상세 매뉴얼
├── package.json               # 프론트엔드 의존성 패키지 명세
│
├── supabase/                  # 백엔드 (Supabase) 디렉토리
│   ├── migrations/
│   │   └── 20260324_init.sql  # DB 스키마, pgvector 설정 및 RLS 보안 정책
│   └── functions/
│       └── match-ingredients/
│           └── index.ts       # Algo Core: Edge Function (알고리즘 은폐 및 유사도 연산)
│
├── src/                       # 프론트엔드 (React + Vite) 소스
│   ├── main.jsx               # React 진입점
│   ├── App.jsx                # 메인 UI (클라이언트 로직 완전 배제, UI-Only)
│   └── index.css              # TailwindCSS 진입점
│
└── ai-engine/                 # [Private Repo / VPC] AI 벡터화 모델
    └── model_api.py           # NLP/GNN 텍스트 임베딩 전용 Private Microservice
```

## 🛡️ AlgoShield Platform: 핵심 보안 아키텍처

본 플랫폼은 **"Algo-as-a-Blackbox"** 원칙에 따라 설계되었습니다.

1. **Client Layer (UI-Only)**: React 프론트엔드에는 매칭 알고리즘이나 임베딩 구조가 전혀 없습니다. 사용자의 검색어(query)만 암호화되어 전송됩니다.
2. **Dynamic Seed Obfuscation**: Edge Function에서 매 요청 시 userId + timestamp 기반의 HMAC 동적 시드를 생성하여 리버스 엔지니어링 공격을 무력화합니다.
3. **Shadow API Pattern**: 의도적으로 노출된 데코이 엔드포인트(`/api/v1/algorithm`)를 통해 악의적인 스크래핑이나 디컴파일 시도를 탐지하고 차단합니다.
4. **Zero-Knowledge Response**: 알고리즘 계산 결과의 세부 수치(벡터 가중치 등)는 절대 반환하지 않으며, 오직 최종 렌더링에 필요한 `id`, `similarity`, `regStatus`만을 반환합니다.

## 🚀 Deployment (배포 가이드)

### 1. Database & Edge Function Deploy
```bash
# Supabase CLI 로그인 및 프로젝트 연결
supabase login
supabase link --project-ref your-project-id

# Database Migration 실행
supabase db push

# Edge Function 배포 (알고리즘 엔진)
supabase functions deploy match-ingredients --no-verify-jwt
```

### 2. Frontend Environment Setup
루트 디렉토리의 `.env.local` 파일에 아래 변수를 세팅합니다.
```
VITE_SUPABASE_URL=https://[YOUR_REF].supabase.co
VITE_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
```

### 3. Frontend Build & Deploy
```bash
npm install
npm run build
# 빌드된 dist 폴더를 배포합니다.
```

## 🔬 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TailwindCSS |
| Backend | Supabase Edge Functions (Deno) |
| Database | PostgreSQL + pgvector |
| Security | AlgoShield (HMAC, RLS, Zero-Knowledge) |
| AI Engine | Private NLP/GNN Microservice |

## 📄 License

Proprietary - All rights reserved. © 2026 K-BIO
