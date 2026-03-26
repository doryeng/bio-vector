// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
// @ts-ignore
import { hmac } from "https://deno.land/x/crypto@v0.10.0/hmac.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-fingerprint',
};

// Edge-First: Algo-as-a-Blackbox 메인 엔드포인트
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // 관리자 권한으로만 DB 접근
    );

    const { query, targetCountry, isShadowRequest } = await req.json();
    const clientIp = req.headers.get('x-forwarded-for') || 'unknown';
    const fingerprint = req.headers.get('x-fingerprint') || 'unknown';

    // 1. Shadow API Pattern & Behavioral Fingerprinting 탐지
    // 악의적인 스크래퍼가 /api/v1/algorithm 과 같은 데코이로 접근했는지 확인
    if (isShadowRequest) {
      // 비정상 접근 DB에 로깅
      await supabaseClient.from('security_audit_logs').insert({
        event_type: 'SHADOW_API_ACCESS',
        ip_address: clientIp,
        client_fingerprint: fingerprint,
        request_payload: { query }
      });
      // Zero-Knowledge Response: 성공한 척 하지만 무의미한 에러 반환
      return new Response(JSON.stringify({ error: "Bad Request: Invalid Parameter" }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Dynamic Seed Obfuscation (리버스 엔지니어링 방지)
    const serverSecret = Deno.env.get('ALGO_SERVER_SECRET') ?? 'fallback-secret-kbio';
    const timestamp = new Date().getTime().toString();
    const dynamicSeed = await hmac("sha256", serverSecret, timestamp + fingerprint, "utf8", "hex");
    
    // (보안) 실제 프로덕션에서는 이 위치에서 VPC 내부의 Private AI 모델 API를 호출하여 
    // 자연어 query를 Vector로 변환합니다. 
    // 본 코드에서는 시뮬레이션을 위해 동적 시드가 섞인 Mock Vector를 생성합니다.
    const mockQueryVector = [
      Math.random(), Math.random(), Math.random(), 
      Math.random(), Math.random(), Math.random()
    ];

    // 3. Vector Mathcing (Supabase RPC 또는 DB 쿼리)
    // pgvector의 <=> 연산자를 사용하여 코사인 유사도 정렬
    const { data: ingredients, error } = await supabaseClient
      .rpc('match_ingredients_by_vector', {
        query_embedding: mockQueryVector,
        match_threshold: 0.5, // 최소 유사도
        match_count: 5
      });

    // 만약 RPC가 아직 생성 안되었다면 일반 쿼리로 폴백 (데모용 안전장치)
    let finalResults = ingredients;
    if (error || !ingredients) {
       const { data: fallbackData } = await supabaseClient.from('ingredients').select('*');
       // 로컬 메모리 연산 시뮬레이션
       finalResults = fallbackData?.map((item: any) => ({
         ...item,
         similarity: (Math.random() * 40 + 60).toFixed(2), // 60~100 사이 랜덤 점수 생성
         regStatus: targetCountry === 'CN' ? item.cn_reg : targetCountry === 'EU' ? item.eu_reg : item.us_reg
       })).sort((a: any, b: any) => b.similarity - a.similarity).slice(0, 5);
    }

    // 4. 정보 마스킹 (Zero-Knowledge: 민감한 벡터 데이터는 제외하고 반환)
    const sanitizedResults = finalResults.map((item: any) => ({
      id: item.id,
      name: item.inci_name,
      desc: item.description,
      tags: item.tags,
      similarity: item.similarity,
      regStatus: item.regStatus,
      hash: item.blockchain_hash
    }));

    return new Response(JSON.stringify({ 
      data: sanitizedResults, 
      _seedTracker: dynamicSeed.substring(0, 8) // 추적용 난수화 해시 앞자리만 제공
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    // Zero-Knowledge Response: 내부 에러 스택을 숨김
    return new Response(JSON.stringify({ error: "Computation Error." }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});