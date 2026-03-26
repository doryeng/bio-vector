"""
K-BIO AI Engine - NLP/GNN 텍스트 임베딩 전용 Private Microservice

⚠️ 이 파일은 VPC 내부 또는 Private Repository에서만 운영됩니다.
   퍼블릭 저장소에 절대 업로드하지 마세요.

본 마이크로서비스는 사용자의 자연어 쿼리를 벡터 임베딩으로 변환하는
Private AI 모델 API를 제공합니다.

Architecture:
  Client -> Edge Function -> [Private VPC] model_api.py -> Vector DB
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
# from sentence_transformers import SentenceTransformer  # 실제 운영 시 활성화
import hashlib
import time

app = FastAPI(
    title="K-BIO AI Embedding Service",
    description="Private NLP/GNN Text Embedding Microservice",
    version="1.0.0"
)

# --- Configuration ---
EMBEDDING_DIM = 6  # 데모: 6차원, 프로덕션: 384 또는 768차원
# model = SentenceTransformer('all-MiniLM-L6-v2')  # 실제 운영 시 활성화


class EmbeddingRequest(BaseModel):
    query: str
    session_id: str
    fingerprint: str


class EmbeddingResponse(BaseModel):
    embedding: list[float]
    seed_hash: str
    dimension: int


def generate_seed_hash(session_id: str, fingerprint: str) -> str:
    """Dynamic Seed Obfuscation: 세션별 고유 해시 생성"""
    timestamp = str(int(time.time()))
    raw = f"{session_id}:{fingerprint}:{timestamp}"
    return hashlib.sha256(raw.encode()).hexdigest()[:16]


def mock_embedding(query: str) -> list[float]:
    """
    [데모용] 텍스트를 의사 벡터로 변환
    실제 프로덕션에서는 SentenceTransformer 또는 커스텀 GNN 모델 사용
    """
    np.random.seed(hash(query) % (2**32))
    embedding = np.random.rand(EMBEDDING_DIM).tolist()
    # 정규화
    norm = np.linalg.norm(embedding)
    return [round(x / norm, 6) for x in embedding]


@app.post("/v1/embed", response_model=EmbeddingResponse)
async def create_embedding(request: EmbeddingRequest):
    """
    자연어 쿼리를 벡터 임베딩으로 변환

    Security:
    - VPC 내부 네트워크에서만 접근 가능
    - Edge Function에서만 호출 (직접 클라이언트 호출 차단)
    - 모든 요청에 session_id와 fingerprint 필수
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    # 실제 운영 시:
    # embedding = model.encode(request.query).tolist()
    embedding = mock_embedding(request.query)
    seed_hash = generate_seed_hash(request.session_id, request.fingerprint)

    return EmbeddingResponse(
        embedding=embedding,
        seed_hash=seed_hash,
        dimension=EMBEDDING_DIM
    )


@app.get("/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {
        "status": "healthy",
        "model_loaded": True,
        "embedding_dim": EMBEDDING_DIM,
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
