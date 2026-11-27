from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import (
    GrievanceClassificationRequest,
    GrievanceClassificationResponse,
    PolicyDocumentCreate,
    PolicyDocumentResponse,
    GrievanceResolutionSuggestion
)
from app.dependencies import get_current_user, require_role
from app.services.ai_classifier import classify_grievance_with_ai
from app.services.rag_service import ingest_policy_document, generate_resolution_recommendation

router = APIRouter(
    prefix="/ai",
    tags=["AI Engine"]
)

@router.post(
    "/classify",
    response_model=GrievanceClassificationResponse,
    status_code=status.HTTP_200_OK,
    summary="AI-assisted grievance classification and priority detection"
)
def classify_complaint(
    request: GrievanceClassificationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Receives a student's grievance text and uses Groq LPU (Qwen/Llama)
    to automatically determine:
    - Department ID & Name
    - Category ID & Name
    - Priority (Low, Medium, High, Urgent)
    - Confidence score and reasoning
    """
    if len(request.complaint_text.strip()) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Complaint text must be at least 10 characters long for AI classification ❌"
        )

    try:
        classification = classify_grievance_with_ai(
            complaint_text=request.complaint_text,
            db=db
        )
        return classification
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI Classification service failed: {str(e)} ❌"
        )



# =========================================================================
# RAG KNOWLEDGE BASE: INGEST POLICY DOCUMENT (Admin only)
# =========================================================================
@router.post(
    "/policies",
    response_model=PolicyDocumentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload & vectorize an institutional policy document into knowledge base",
    dependencies=[Depends(require_role("admin"))]
)
def upload_policy_document(
    policy: PolicyDocumentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if len(policy.content.strip()) < 50:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Policy document content must be at least 50 characters long ❌"
        )

    try:
        doc = ingest_policy_document(
            title=policy.title,
            content=policy.content,
            department_id=policy.department_id,
            uploaded_by=current_user.id,
            db=db
        )
        return doc
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to ingest policy document: {str(e)} ❌"
        )


# =========================================================================
# RAG RESOLUTION ADVISOR: GENERATE RESOLUTION (Staff & Admin only)
# =========================================================================
@router.post(
    "/suggest-resolution/{grievance_id}",
    response_model=GrievanceResolutionSuggestion,
    status_code=status.HTTP_200_OK,
    summary="RAG-assisted policy-grounded resolution recommendation for staff"
)
def get_resolution_suggestion(
    grievance_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in ["staff", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only staff and admin can request AI resolution recommendations ❌"
        )

    try:
        suggestion = generate_resolution_recommendation(
            grievance_id=grievance_id,
            db=db
        )
        return suggestion
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate resolution recommendation: {str(e)} ❌"
        )