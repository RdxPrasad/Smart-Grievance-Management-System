from groq.types import embedding
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.models import PolicyDocument, PolicyChunk , Grievance
from app.services.embedding_service import get_embedding, chunk_text
from app.schemas import GrievanceResolutionSuggestion, RetrievedPolicyContext

import os
import json
from groq import Groq



def ingest_policy_document(
    title: str,
    content: str,
    department_id: Optional[int],
    uploaded_by: Optional[int],
    db: Session,
    chunk_size: int = 500,
    overlap: int = 50
) -> PolicyDocument:
    doc = PolicyDocument(
        title = title.strip() ,
        department_id = department_id,
        uploaded_by = uploaded_by
    )

    db.add(doc) 
    db.commit()
    db.refresh(doc)

    chunks = chunk_text(content,chunk_size=chunk_size,overlap=overlap)

    for idx , chunk_str in enumerate(chunks) :
        embedding_vector = get_embedding(chunk_str)
        chunk_obj = PolicyChunk(
            document_id = doc.id ,
            chunk_index = idx ,
            content = chunk_str ,
            embedding = embedding_vector
        )

        db.add(chunk_obj)

    db.commit()
    return doc 


def search_relevant_policies(
    query_text: str,
    db: Session,
    department_id: Optional[int] = None,
    top_k: int = 3
) -> List[Dict[str, Any]]:
    """
    Given a query (e.g. Rahul's grievance text):
    1. Embeds the query into a 384-dimensional vector.
    2. Performs cosine distance search using pgvector (<=> operator).
    3. Returns the top_k most relevant policy paragraphs.
    """
    query_vector = get_embedding(query_text)
    if not query_vector:
        return []

    # Cosine distance operator in pgvector
    distance_expr = PolicyChunk.embedding.cosine_distance(query_vector)

    query = (
        db.query(PolicyChunk, distance_expr.label("distance"))
        .join(PolicyDocument, PolicyChunk.document_id == PolicyDocument.id)
    )

    if department_id:
        query = query.filter(
            (PolicyDocument.department_id == department_id) |
            (PolicyDocument.department_id.is_(None))
        )

    results = query.order_by(distance_expr.asc()).limit(top_k).all()

    matched_chunks = []
    for chunk, distance in results:
        similarity = 1.0 - float(distance) if distance is not None else 0.0
        matched_chunks.append({
            "document_title": chunk.document.title if chunk.document else "General Policy",
            "chunk_index": chunk.chunk_index,
            "content": chunk.content,
            "similarity_score": round(similarity, 4)
        })

    return matched_chunks


def generate_resolution_recommendation(
    grievance_id: int,
    db: Session
) -> GrievanceResolutionSuggestion:
    """
    RAG Resolution Engine:
    1. Fetches the grievance from PostgreSQL.
    2. Searches the knowledge base (pgvector) for top matching policy clauses.
    3. Prompts Groq LLM to draft a policy-grounded resolution recommendation for staff.
    """
    grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
    if not grievance:
        raise ValueError(f"Grievance with ID #{grievance_id} does not exist.")

    # 1. Retrieve the top relevant policy clauses using vector similarity
    matched_policies = search_relevant_policies(
        query_text=grievance.complaint,
        db=db,
        department_id=grievance.department_id,
        top_k=3
    )

    context_text = ""
    retrieved_contexts = []
    if matched_policies:
        for idx, p in enumerate(matched_policies, 1):
            context_text += f"\n--- Policy Source [{idx}]: {p['document_title']} ---\n{p['content']}\n"
            retrieved_contexts.append(
                RetrievedPolicyContext(
                    document_title=p["document_title"],
                    content=p["content"],
                    similarity_score=p["similarity_score"]
                )
            )
    else:
        context_text = "No specific institutional policy document found for this issue."

    # 2. Construct Grounded RAG Prompt
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY not configured in .env.")
    client = Groq(api_key=api_key)

    system_prompt = f"""
You are the Chief Grievance Resolution Advisor for an educational institution.
Your job is to provide college staff with a clear, policy-grounded recommendation to resolve a student complaint.

STUDENT COMPLAINT:
"{grievance.complaint}"

CURRENT STATUS: {grievance.status}
PRIORITY: {grievance.priority}

RETRIEVED INSTITUTIONAL POLICY CLAUSES:
{context_text}

INSTRUCTIONS:
1. Base your recommended action directly on the retrieved institutional policy clauses whenever applicable.
2. If the policy specifies timelines, replacement rules, fee waiver terms, or grace periods, explicitly state them.
3. If no relevant policy is found, provide a fair, common-sense administrative action and note that no specific policy was matched.
4. Provide concrete, step-by-step instructions that the staff member can review, approve, and send to the student.

You must respond STRICTLY with a valid JSON object matching this schema:
{{
  "complaint_summary": "<concise 1-2 sentence summary of the core issue>",
  "recommended_action": "<detailed, actionable resolution recommendation for college staff to resolve the grievance>",
  "relevant_policy_citations": ["<name of policy rule or clause cited>"],
  "confidence_assessment": "<e.g. High - Grounded in Section X of College SOP or Medium/Low>"
}}
"""

    response = client.chat.completions.create(
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": "Please generate the resolution recommendation based on the provided policy clauses."}
        ],
        model="qwen/qwen3.8-27b",
        temperature=0.1,
        response_format={"type": "json_object"}
    )

    raw_json = response.choices[0].message.content
    parsed = json.loads(raw_json)

    return GrievanceResolutionSuggestion(
        grievance_id=grievance.id,
        complaint_summary=parsed.get("complaint_summary", ""),
        recommended_action=parsed.get("recommended_action", ""),
        relevant_policy_citations=parsed.get("relevant_policy_citations", []),
        retrieved_contexts=retrieved_contexts,
        confidence_assessment=parsed.get("confidence_assessment", "Moderate")
    )