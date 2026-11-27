import os
import sys
from pathlib import Path

repo_root = Path(__file__).resolve().parents[1]
sys.path.append(str(repo_root))

from dotenv import load_dotenv
load_dotenv(repo_root / ".env")

from app.database import SessionLocal
from app.models import PolicyDocument, PolicyChunk
from app.services.rag_service import ingest_policy_document, search_relevant_policies

def test_rag():
    db = SessionLocal()
    try:
        print("\n" + "="*70)
        print("📚 STEP 1: INGESTING SAMPLE COLLEGE POLICY DOCUMENT")
        print("="*70)

        sample_policy_title = "College General Code of Conduct & Facilities SOP 2026"
        sample_policy_content = """
        SECTION 1: HOSTEL REGULATIONS & DAMAGES
        All hostel residents must ensure electrical appliances like heaters and irons are turned off before vacating rooms. 
        Any damage to room window locks, switches, or sanitary fittings due to normal wear and tear will be repaired by the college maintenance team within 24 hours free of charge. Intentional damage will incur a penalty of Rs. 1000 plus replacement costs.

        SECTION 2: LABORATORY & COMPUTER WORKSTATIONS
        Students working in computer laboratories must immediately report malfunctioning monitors, keyboards, or sparking switchboards to the lab technician. 
        Under no circumstances should students attempt self-repair of electrical boards. Lab assistants are mandated to log a ticket with IT Support and cordon off the faulty workstation within 30 minutes.

        SECTION 3: EXAMINATION ELIGIBILITY & FEE CLEARANCE
        Students with bank transaction delays for semester fee payments are eligible for a Provisional Examination Admit Slip upon presenting a stamped bank transaction receipt. 
        The accounts department will grant a grace period of 7 business days to reconcile payment records without debarring the student from practical or theory tests.
        """

        # Ingest into PostgreSQL
        doc = ingest_policy_document(
            title=sample_policy_title,
            content=sample_policy_content,
            department_id=None,
            uploaded_by=None,
            db=db,
            chunk_size=350,
            overlap=40
        )
        print(f"✅ Policy Document Created: ID #{doc.id} - '{doc.title}'")

        chunk_count = db.query(PolicyChunk).filter(PolicyChunk.document_id == doc.id).count()
        print(f"✅ Generated & Embedded {chunk_count} vector chunks in Supabase pgvector!\n")

        print("="*70)
        print("🔍 STEP 2: TESTING SEMANTIC VECTOR SEARCH (PGVECTOR)")
        print("="*70)

        test_queries = [
            "My semester fee was debited from bank but accounts section has not given my hall ticket for tomorrow's exam.",
            "The window lock in hostel room 204 broke during rain and wind. Who will fix it?",
            "Computer monitor in lab 3 is sparking and smoking near power board."
        ]

        for idx, query in enumerate(test_queries, 1):
            print(f"\n[Student Grievance Query #{idx}]:")
            print(f"\"{query}\"")
            print("\nSearching Supabase pgvector for top matching policy clauses...")
            
            matches = search_relevant_policies(query_text=query, db=db, top_k=1)
            
            if matches:
                top_match = matches[0]
                print(f"🎯 Matched Document : {top_match['document_title']}")
                print(f"📊 Similarity Score : {top_match['similarity_score'] * 100:.2f}%")
                print(f"📖 Retrieved Policy :\n{top_match['content'].strip()}")
            else:
                print("❌ No matching policy found.")
            print("-" * 70)

        print("\n🎉 RAG RETRIEVAL TEST COMPLETED SUCCESSFULLY!\n")

    finally:
        db.close()

if __name__ == "__main__":
    test_rag()