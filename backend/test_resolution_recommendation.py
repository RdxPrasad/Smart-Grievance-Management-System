import os
import sys
from pathlib import Path

repo_root = Path(__file__).resolve().parents[1]
sys.path.append(str(repo_root))

from dotenv import load_dotenv
load_dotenv(repo_root / ".env")

from app.database import SessionLocal
from app.models import Grievance
from app.services.rag_service import generate_resolution_recommendation

def main():
    db = SessionLocal()
    try:
        # Get the latest grievance
        g = db.query(Grievance).order_by(Grievance.id.desc()).first()
        if not g:
            print("No grievances found in database to test.")
            return

        print("\n" + "="*70)
        print(f"🤖 TESTING RAG RESOLUTION ADVISOR ON GRIEVANCE #{g.id}")
        print("="*70)
        print(f"Student Complaint:\n\"{g.complaint}\"")
        print(f"Department ID: {g.department_id} | Priority: {g.priority}\n")

        print("Searching pgvector knowledge base & generating resolution recommendation with Groq...")
        res = generate_resolution_recommendation(g.id, db)

        print("\n--- RAG RESOLUTION RESULT ---")
        print(f"📝 Summary:\n   {res.complaint_summary}\n")
        print(f"📖 Policy Citations:\n   {', '.join(res.relevant_policy_citations)}\n")
        print(f"💡 Recommended Action for Staff:\n   {res.recommended_action}\n")
        print(f"🎯 Confidence Assessment:\n   {res.confidence_assessment}\n")
        print(f"🔍 Retrieved Chunks Count: {len(res.retrieved_contexts)}")
        print("="*70 + "\n")
    finally:
        db.close()

if __name__ == "__main__":
    main()
