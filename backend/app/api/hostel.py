from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.hostel import HostelCreate, HostelUpdate, HostelResponse, HostelAllotment, RoommateAllotment
from app.services import hostel_service
from app.models.user import User
from typing import List
from datetime import date

router = APIRouter(prefix="/hostel", tags=["Hostel"])


@router.post("/rooms", response_model=HostelResponse, status_code=201)
async def create_room(hostel_data: HostelCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.create_room(db, hostel_data)


@router.get("/rooms", response_model=List[HostelResponse])
async def get_rooms(skip: int = 0, limit: int = 10, is_occupied: bool = None, block: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.get_all_rooms(db, skip, limit, is_occupied, block)


@router.get("/rooms/{hostel_id}", response_model=HostelResponse)
async def get_room(hostel_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.get_room_by_id(db, hostel_id)


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.get_hostel_stats(db)


@router.get("/roommate-matches")
async def get_roommate_matches(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.get_roommate_matches(db)


@router.post("/allot", response_model=HostelResponse)
async def allot_room(allotment_data: HostelAllotment, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.allot_room(db, allotment_data)


@router.post("/vacate/{hostel_id}", response_model=HostelResponse)
async def vacate_room(hostel_id: int, vacating_date: date, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.vacate_room(db, hostel_id, vacating_date)


@router.post("/allot-roommates")
async def allot_roommates(allotment_data: RoommateAllotment, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await hostel_service.allot_roommates(db, allotment_data)


@router.post("/ai-events")
async def get_hostel_ai_events(payload: dict, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    block = payload.get("block", "A Block")
    
    # Analyze block demographics dynamically
    from sqlalchemy import select
    from app.models.hostel import Hostel
    from app.models.student import Student
    
    result = await db.execute(select(Hostel).where(Hostel.block == block))
    rooms = result.scalars().all()
    
    occupied_students_ids = [r.student_id for r in rooms if r.student_id]
    
    departments = {}
    if occupied_students_ids:
        s_result = await db.execute(select(Student).where(Student.id.in_(occupied_students_ids)))
        students = s_result.scalars().all()
        for s in students:
            departments[s.department] = departments.get(s.department, 0) + 1
            
    dept_breakdown = ", ".join([f"{k} ({v} residents)" for k, v in departments.items()]) if departments else "General Engineering students"
    
    prompt = f"""
    You are an expert College Residential Life Director and Hostel Warden Event Planner.
    We want to draft a vibrant weekend building community event for residents in "{block}".
    
    Resident Demographics for this block:
    - {dept_breakdown}
    
    Design a tailored hostel community event recommendation (max 150 words). Provide a JSON response with:
    1. "title": A catchy, fun event name (e.g. Newton A - IoT Late-Night Pizza Hack).
    2. "category": Event category (e.g. Social, Academic, Welfare, Sports).
    3. "description": A highly engaging 2-sentence description detailing what the event is and why it was matched to their demographics (e.g. "Because Block A houses a high concentration of CSE late night-owls, we've set up a midnight code challenge...").
    4. "circular_message": A ready-to-broadcast community notice message that the warden can copy and send to all residents in this block.
    
    Return ONLY a single valid JSON block containing:
    {{
      "title": "string",
      "category": "string",
      "description": "string",
      "circular_message": "string"
    }}
    """
    
    import json
    from app.services.groq_service import call_groq_api
    
    # Fallback default values
    fallback = {
        "title": f"{block} Weekend Chess & Snacks Lounge",
        "category": "Social",
        "description": f"Gather with fellow hostel residents of {block} for a relaxing evening of chess, puzzles, and light refreshments.",
        "circular_message": f"Attention residents of {block}! Join us this Saturday at 7 PM in the common lounge for our Chess & Snacks mixer. Meet your neighbors and unwind!"
    }
    
    try:
        response_text = await call_groq_api(prompt, system_prompt="You are a creative hostel life director. Return only JSON.")
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        data = json.loads(response_text)
        return data
    except Exception as e:
        import logging
        logging.getLogger(__name__).warning(f"Groq Hostel Event planner failed, using fallback: {e}")
        return fallback

