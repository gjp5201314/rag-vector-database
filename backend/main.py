from __future__ import annotations
import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

app = FastAPI(title="RAG Vector Database API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str
    top_k: int = 5

class UploadResponse(BaseModel):
    collection_name: str
    uploaded_files: List[Dict[str, str]]
    message: str

class SourceDocument(BaseModel):
    content: str
    metadata: Dict[str, Any]
    score: float

class QueryResponse(BaseModel):
    query: str
    answer: str
    sources: List[SourceDocument]

class CollectionInfo(BaseModel):
    name: str
    count: int

rag_engine = None

def get_rag_engine():
    global rag_engine
    if rag_engine is None:
        from rag_engine import RAGEngine
        rag_engine = RAGEngine()
    return rag_engine

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

@app.post("/api/collections", response_model=CollectionInfo)
async def create_collection(name: str):
    try:
        engine = get_rag_engine()
        collection = engine.create_collection(name)
        return CollectionInfo(name=collection.name, count=collection.count())
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/collections", response_model=List[CollectionInfo])
async def list_collections():
    engine = get_rag_engine()
    return engine.list_collections()

@app.delete("/api/collections/{collection_name}")
async def delete_collection(collection_name: str):
    engine = get_rag_engine()
    engine.delete_collection(collection_name)
    return {"message": f"Collection '{collection_name}' deleted successfully"}

@app.post("/api/collections/{collection_name}/upload", response_model=UploadResponse)
async def upload_documents(collection_name: str, files: List[UploadFile] = File(...)):
    try:
        engine = get_rag_engine()
        results = []
        for file in files:
            content = await engine.extract_text(file)
            doc_id = await engine.add_document(collection_name, content, file.filename)
            results.append({"filename": file.filename, "document_id": doc_id})
        return UploadResponse(
            collection_name=collection_name,
            uploaded_files=results,
            message=f"Successfully uploaded {len(results)} files"
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/collections/{collection_name}/query", response_model=QueryResponse)
async def query_documents(collection_name: str, request: QueryRequest):
    try:
        engine = get_rag_engine()
        results = engine.query(collection_name, request.query, request.top_k)
        answer = engine.generate_answer(request.query, results)
        return QueryResponse(
            query=request.query,
            answer=answer,
            sources=[src.model_dump() if hasattr(src, 'model_dump') else src for src in results]
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
