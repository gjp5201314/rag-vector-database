import os
import uuid
import hashlib
import chromadb
from chromadb.config import Settings as ChromaSettings
from chromadb import Documents, EmbeddingFunction, Embeddings
from fastapi import UploadFile
from config import settings
from models import SourceDocument, CollectionInfo

class SimpleEmbeddingFunction(EmbeddingFunction):
    def __call__(self, input: Documents) -> Embeddings:
        embeddings = []
        for doc in input:
            hash_bytes = hashlib.sha256(doc.encode('utf-8')).digest()
            embedding = [float(b) / 255.0 for b in hash_bytes[:384]]
            while len(embedding) < 384:
                embedding.append(0.0)
            embeddings.append(embedding[:384])
        return embeddings

class RAGEngine:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=settings.CHROMA_DB_PATH)
        self._collections = {}
        self._embedding_function = SimpleEmbeddingFunction()
    
    def create_collection(self, name: str):
        collection = self.client.get_or_create_collection(
            name=name,
            embedding_function=self._embedding_function,
            metadata={"hnsw:space": "cosine"}
        )
        self._collections[name] = collection
        return collection
    
    def list_collections(self) -> list[CollectionInfo]:
        collections = self.client.list_collections()
        result = []
        for coll in collections:
            collection = self.client.get_collection(coll.name)
            result.append(CollectionInfo(name=coll.name, count=collection.count()))
        return result
    
    def delete_collection(self, name: str):
        self.client.delete_collection(name)
        if name in self._collections:
            del self._collections[name]
    
    async def extract_text(self, file: UploadFile) -> str:
        content = await file.read()
        filename = file.filename.lower()
        
        if filename.endswith('.txt'):
            return content.decode('utf-8')
        elif filename.endswith('.pdf'):
            from PyPDF2 import PdfReader
            from io import BytesIO
            reader = PdfReader(BytesIO(content))
            return '\n'.join([page.extract_text() for page in reader.pages])
        elif filename.endswith('.docx'):
            from docx import Document
            from io import BytesIO
            doc = Document(BytesIO(content))
            return '\n'.join([para.text for para in doc.paragraphs])
        else:
            return content.decode('utf-8', errors='ignore')
    
    async def add_document(self, collection_name: str, text: str, filename: str) -> str:
        collection = self.client.get_collection(collection_name, embedding_function=self._embedding_function)
        
        chunks = self._chunk_text(text, settings.CHUNK_SIZE, settings.CHUNK_OVERLAP)
        
        ids = [f"{filename}_{uuid.uuid4().hex[:8]}_{i}" for i in range(len(chunks))]
        metadatas = [{"filename": filename, "chunk_index": i} for i in range(len(chunks))]
        
        collection.add(
            documents=chunks,
            ids=ids,
            metadatas=metadatas
        )
        
        return ids[0]
    
    def _chunk_text(self, text: str, chunk_size: int, chunk_overlap: int) -> list[str]:
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunk = text[start:end]
            chunks.append(chunk)
            start += chunk_size - chunk_overlap
        return chunks
    
    def query(self, collection_name: str, query: str, top_k: int = 5) -> list[SourceDocument]:
        collection = self.client.get_collection(collection_name, embedding_function=self._embedding_function)
        
        results = collection.query(
            query_texts=[query],
            n_results=top_k
        )
        
        documents = []
        for i in range(len(results['documents'][0])):
            doc = SourceDocument(
                content=results['documents'][0][i],
                metadata=results['metadatas'][0][i],
                score=results['distances'][0][i] if 'distances' in results else 0.0
            )
            documents.append(doc)
        
        return documents
    
    def generate_answer(self, query: str, sources: list[SourceDocument]) -> str:
        if not settings.OPENAI_API_KEY:
            return self._generate_local_answer(query, sources)
        
        try:
            from openai import OpenAI
            client = OpenAI(
                api_key=settings.OPENAI_API_KEY,
                base_url=settings.OPENAI_API_BASE
            )
            
            context = "\n\n".join([doc.content for doc in sources])
            
            prompt = f"""Based on the following context, please answer the user's question.

Context:
{context}

Question: {query}

Answer:"""
            
            response = client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that answers questions based on the provided context."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=settings.MAX_TOKENS
            )
            
            return response.choices[0].message.content
        except Exception as e:
            print(f"Error using OpenAI API: {e}")
            return self._generate_local_answer(query, sources)
    
    def _generate_local_answer(self, query: str, sources: list[SourceDocument]) -> str:
        if not sources:
            return "No relevant documents found. Please try a different query."
        
        context = "\n\n".join([doc.content[:500] for doc in sources])
        
        return f"""Based on the retrieved documents, here's information related to your query:

{context[:1000]}

---
Note: Configure OPENAI_API_KEY in .env file for AI-powered answers. Currently showing raw document excerpts."""
