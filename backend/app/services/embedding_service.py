from groq.types import embedding
from typing import List 
from fastembed import TextEmbedding

_model = None 

def get_model() -> TextEmbedding:
    global _model 
    if _model is None:
        _model = TextEmbedding(model_name="sentence-transformers/all-MiniLM-L6-v2")
    return _model   # <-- Make sure this is outside the if block!


def get_embedding(text: str) -> List[float]:
    if not text:
        return []
    model = get_model()
    embeddings = list(model.embed([text]))  # Notice [text] as a list!
    return embeddings[0].tolist()

def chunk_text( text : str, chunk_size : int = 500, overlap : int = 50 ) -> List[str] :
    cleaned_text = text.strip()

    if not cleaned_text :
        return []
    
    if len(cleaned_text) <= chunk_size :
        return [cleaned_text]
    
    chunks = []
    start = 0 

    while start < len(cleaned_text):
        end = start + chunk_size

        if end < len(cleaned_text) :
            nearest_space = cleaned_text.rfind(" ",start,end)
            nearest_newline = cleaned_text.rfind("\n",start,end)
            split_pos = max(nearest_space,nearest_newline)
            if split_pos != -1 and split_pos > start :
                end = split_pos
        
        chunk = cleaned_text[start:end].strip()
        if chunk :
            chunks.append(chunk)

        start = end - overlap if end - overlap > start else end 
    
    return chunks