from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.grievance import GrievanceCreate, GrievanceUpdate, GrievanceResponse
from app.services import grievance_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/grievances", tags=["Grievance"])


@router.post("/", response_model=GrievanceResponse, status_code=201)
async def raise_grievance(grievance_data: GrievanceCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await grievance_service.raise_grievance(db, grievance_data)


@router.get("/", response_model=List[GrievanceResponse])
async def get_grievances(skip: int = 0, limit: int = 10, status: str = None, category: str = None, priority: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await grievance_service.get_all_grievances(db, skip, limit, status, category, priority)


@router.get("/student/{student_id}", response_model=List[GrievanceResponse])
async def get_grievances_by_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await grievance_service.get_grievances_by_student(db, student_id)


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await grievance_service.get_grievance_stats(db)


@router.put("/{grievance_id}", response_model=GrievanceResponse)
async def update_grievance(grievance_id: int, grievance_data: GrievanceUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await grievance_service.update_grievance(db, grievance_id, grievance_data)


@router.post("/ai-response")
async def get_grievance_ai_response(payload: dict, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    grievance_id = payload.get("grievance_id")
    if not grievance_id:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="grievance_id is required")
        
    from sqlalchemy import select
    from app.models.grievance import Grievance
    from app.models.student import Student
    
    result = await db.execute(select(Grievance).where(Grievance.id == grievance_id))
    grievance = result.scalar_one_or_none()
    if not grievance:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Grievance not found")
        
    s_result = await db.execute(select(Student).where(Student.id == grievance.student_id))
    student = s_result.scalar_one_or_none()
    student_name = student.name if student else f"Student #{grievance.student_id}"
    
    prompt = f"""
    You are an expert College Dean of Student Welfare and Communications Officer.
    We need to write a highly professional, empathetic, and de-escalating official resolution response to a student's grievance:
    
    Student Name: {student_name}
    Grievance Category: {grievance.category}
    Subject: {grievance.subject}
    Description: {grievance.description}
    AI Sentiment Analysis: {grievance.ai_sentiment}
    
    Write an official resolution message draft (max 120 words). Provide a JSON response with:
    1. "empathy_statement": A warm statement acknowledging their distress.
    2. "investigation_details": A sentence explaining what action has been taken/investigated (e.g. "We have contacted the Hostel Warden...").
    3. "resolution_action": The direct resolution/action step (e.g. "Maintenance has been dispatched to fix the issue...").
    4. "complete_draft": A ready-to-send cohesive official response message that the dean can copy, sign off, and send.
    
    Return ONLY a single valid JSON block containing:
    {{
      "empathy_statement": "string",
      "investigation_details": "string",
      "resolution_action": "string",
      "complete_draft": "string"
    }}
    """
    
    import json
    from app.services.groq_service import call_groq_api
    
    fallback = {
        "empathy_statement": "We sincerely acknowledge your concern and understand your distress regarding this issue.",
        "investigation_details": f"We have routed this grievance directly to the {grievance.category.capitalize()} department supervisor.",
        "resolution_action": "Immediate inspection is being scheduled to resolve your query.",
        "complete_draft": f"Dear {student_name},\n\nThank you for raising this issue. We understand your concern regarding '{grievance.subject}'. We have dispatched this directly to our team for immediate inspection.\n\nBest regards,\nOffice of Student Welfare"
    }
    
    try:
        response_text = await call_groq_api(prompt, system_prompt="You are a smart collegiate communications officer. Return only JSON.")
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        data = json.loads(response_text)
        return data
    except Exception as e:
        import logging
        logging.getLogger(__name__).warning(f"Groq Grievance de-escalation failed, using fallback: {e}")
        return fallback
