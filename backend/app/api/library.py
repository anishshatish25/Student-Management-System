from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.library import LibraryCreate, LibraryUpdate, LibraryResponse, LibraryReturn, ProcurementOrderCreate, ProcurementOrderResponse
from app.services import library_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/library", tags=["Library"])


@router.post("/issue", response_model=LibraryResponse, status_code=201)
async def issue_book(library_data: LibraryCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.issue_book(db, library_data)


@router.get("/", response_model=List[LibraryResponse])
async def get_records(skip: int = 0, limit: int = 10, status: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.get_all_records(db, skip, limit, status)


@router.get("/student/{student_id}", response_model=List[LibraryResponse])
async def get_records_by_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.get_records_by_student(db, student_id)


@router.get("/overdue")
async def get_overdue_books(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.get_overdue_books(db)


@router.get("/demand-forecast")
async def get_demand_forecast(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.get_demand_forecast(db)


@router.post("/return", response_model=LibraryResponse)
async def return_book(return_data: LibraryReturn, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.return_book(db, return_data)


@router.put("/{record_id}", response_model=LibraryResponse)
async def update_record(record_id: int, library_data: LibraryUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.models.library import LibraryRecord
    from sqlalchemy import select
    result = await db.execute(select(LibraryRecord).where(LibraryRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Library record not found")
    update_obj = library_data.dict(exclude_unset=True)
    for key, value in update_obj.items():
        setattr(record, key, value)
    await db.commit()
    await db.refresh(record)
    return record


@router.post("/procurements", response_model=ProcurementOrderResponse, status_code=201)
async def create_procurement_order(order_data: ProcurementOrderCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.create_procurement_order(db, order_data)


@router.get("/procurements", response_model=List[ProcurementOrderResponse])
async def get_all_procurement_orders(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await library_service.get_all_procurement_orders(db)


@router.put("/procurements/{order_id}/receive", response_model=ProcurementOrderResponse)
async def receive_procurement(order_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.models.library import ProcurementOrder
    from sqlalchemy import select
    from datetime import datetime, timezone, timedelta

    result = await db.execute(select(ProcurementOrder).where(ProcurementOrder.id == order_id))
    order = result.scalar_one_or_none()
    if not order:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Procurement order not found")

    # Use Python built-in IST offset (+5:30) — no pytz required
    ist = timezone(timedelta(hours=5, minutes=30))
    local_time = datetime.now(ist)
    arrival_time_str = local_time.strftime("%I:%M %p")

    order.status = f"Arrived ({arrival_time_str})"
    await db.commit()
    await db.refresh(order)
    return order


@router.post("/ai-research")
async def get_library_ai_research(payload: dict, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    topic = payload.get("topic")
    if not topic:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="topic is required")
        
    prompt = f"""
    You are an expert College Research Librarian and Academic Study Syllabus Architect.
    A student is asking for a comprehensive study roadmap and curriculum reading path for the topic:
    "{topic}"
    
    Review your knowledge base and provide a highly targeted research strategy (max 200 words). Include:
    1. Study Reading Roadmap: A structured step-by-step 3-phase curriculum roadmap to learn this topic.
    2. Curated Library Textbook Recommendations: Suggest 2 actual or highly relevant academic textbooks (including Title and Author) and specific sub-chapters to study.
    3. Essential Research Search Keywords: 3 precise keyphrases they should search in the catalog.
    
    Structure it beautifully with clear headers and bullet points.
    """
    
    from app.services.groq_service import call_groq_api
    try:
        report = await call_groq_api(prompt, system_prompt="You are a brilliant library director and university professor.", max_tokens=800)
        return {"research_roadmap": report}
    except Exception as e:
        return {
            "research_roadmap": f"Syllabus roadmap generated dynamically. Fallback strategy for '{topic}': Review core fundamentals, compile key research notes, and consult primary academic textbook references in the computer science library. (Error: {str(e)})"
        }

