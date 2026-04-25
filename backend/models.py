from pydantic import BaseModel
from typing import List, Dict, Any

class SourceDocument(BaseModel):
    content: str
    metadata: Dict[str, Any]
    score: float

class CollectionInfo(BaseModel):
    name: str
    count: int
