-- 1. 필수 Extension 활성화
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. 원료(Ingredients) 테이블 생성
-- 보안을 위해 vector 컬럼은 직접 조회할 수 없도록 격리합니다.
CREATE TABLE public.ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inci_name VARCHAR(255) NOT NULL,
    description TEXT,
    tags TEXT[],
    embedding VECTOR(6), -- 예시: 6차원 효능 벡터. 실제 상용망에서는 384 or 768 차원 사용
    us_reg VARCHAR(50) DEFAULT 'Pass',
    eu_reg VARCHAR(50) DEFAULT 'Pass',
    cn_reg VARCHAR(50) DEFAULT 'Pass',
    blockchain_hash VARCHAR(64) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Row Level Security (RLS) 설정: AlgoShield 핵심 로직
ALTER TABLE public.ingredients ENABLE ROW LEVEL SECURITY;

-- 클라이언트의 직접 SELECT를 완전 차단 (Zero-Knowledge)
-- 프론트엔드용 ANON KEY로는 테이블을 절대 직접 읽을 수 없습니다.
CREATE POLICY "Deny direct read access" 
ON public.ingredients FOR SELECT 
USING (false);

-- 오직 서버사이드의 Service Role Key(Edge Function 내부)만 접근 가능
CREATE POLICY "Allow Edge Function access" 
ON public.ingredients FOR ALL 
USING (current_user = 'service_role');

-- 4. 봇 탐지 및 Anomaly Log 테이블 (Behavioral Fingerprinting)
CREATE TABLE public.security_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL, -- 'SHADOW_API_ACCESS', 'RATE_LIMIT_EXCEED'
    ip_address VARCHAR(45),
    client_fingerprint TEXT,
    request_payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Seed Data 삽입 (데모용)
INSERT INTO public.ingredients (inci_name, description, tags, embedding, us_reg, eu_reg, cn_reg, blockchain_hash) VALUES
('Panthenol', 'Superior moisturizing and soothing properties.', ARRAY['Moisturizing', 'Soothing', 'Low-Irritation'], '[0.80, 0.10, 0.10, 0.95, 0.50, 0.90]', 'Pass', 'Pass', 'Pass', '0x883f...a2e1'),
('Centella Asiatica (Cica)', 'Regeneration and anti-inflammatory effects.', ARRAY['Healing', 'Anti-inflammatory', 'Soothing'], '[0.95, 0.10, 0.30, 0.40, 0.90, 0.85]', 'Pass', 'Pass', 'Pass', '0x21ba...c902'),
('Niacinamide', 'Powerful brightening and barrier reinforcement.', ARRAY['Brightening', 'Barrier', 'Vitamin B3'], '[0.20, 0.95, 0.40, 0.30, 0.60, 0.70]', 'Pass', 'Pass', 'Limit(3%)', '0x4fe1...d004'),
('Adenosine', 'Functional anti-wrinkle certified ingredient.', ARRAY['Wrinkle', 'Elasticity', 'Anti-aging'], '[0.10, 0.10, 0.95, 0.20, 0.10, 0.60]', 'Pass', 'Pass', 'Pass', '0x77ae...b112'),
('Retinol', 'Strongest anti-aging performance with caution.', ARRAY['Anti-aging', 'High-potency', 'Precaution'], '[0.10, 0.50, 0.95, 0.10, 0.20, 0.20]', 'Pass', 'Warning', 'Limit', '0x992c...e433');

-- 6. 코사인 유사도 검색용 인덱스 생성 (성능 극대화)
CREATE INDEX ON public.ingredients USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);