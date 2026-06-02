from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.semester import SemesterCreate, SemesterUpdate, SemesterResponse
from app.services import semester_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/semesters", tags=["Semester"])


@router.post("/", response_model=SemesterResponse, status_code=201)
async def create_semester(semester_data: SemesterCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await semester_service.create_semester(db, semester_data)


@router.get("/", response_model=List[SemesterResponse])
async def get_semesters(skip: int = 0, limit: int = 10, academic_year: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await semester_service.get_all_semesters(db, skip, limit, academic_year)


@router.get("/student/{student_id}", response_model=List[SemesterResponse])
async def get_semesters_by_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await semester_service.get_semesters_by_student(db, student_id)


@router.get("/stats")
async def get_stats(academic_year: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await semester_service.get_semester_stats(db, academic_year)


@router.put("/{semester_id}", response_model=SemesterResponse)
async def update_semester(semester_id: int, semester_data: SemesterUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await semester_service.update_semester(db, semester_id, semester_data)


@router.post("/ai-advisor")
async def get_semester_ai_advisor(payload: dict, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    student_id = payload.get("student_id")
    if not student_id:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="student_id is required")
        
    # Get all semesters for this student
    student_semesters = await semester_service.get_semesters_by_student(db, student_id)
    if not student_semesters:
        return {
            "advisor_report": "No historic semester registries found to generate GPA projections. Enroll in active semesters to unleash AI GPA forecasting."
        }
        
    # Get student details
    from sqlalchemy import select
    from app.models.student import Student
    res = await db.execute(select(Student).where(Student.id == student_id))
    student = res.scalar_one_or_none()
    
    # Construct history details for the prompt
    history = []
    for sem in student_semesters:
        history.append(
            f"- Semester {sem.semester_number} ({sem.academic_year}): SGPA: {sem.sgpa or 'N/A'}, CGPA: {sem.cgpa or 'N/A'}, Backlogs: {sem.backlog_count}, Standing: {sem.result}"
        )
        
    history_str = "\n".join(history)
    student_name = student.name if student else f"Student #{student_id}"
    dept = student.department if student else "Engineering"
    
    prompt = f"""
    As an expert AI Academic Registrar and Advisor, review this student's grade standing:
    Name: {student_name}
    Department: {dept}
    
    GPA Semester History:
    {history_str}
    
    Provide a professional, strategic academic performance strategy report (max 150 words). Include:
    1. Historical Performance Analysis: Brief analysis of their SGPA/CGPA trajectory.
    2. GPA Trend Forecast: Project their SGPA/CGPA for the upcoming term based on their historical curve and list backlog risks.
    3. Action Plan: 2 bulleted strategic study hours advice/guideline items to ensure honors division.
    
    Keep the layout extremely clean with clear headings. Use professional formatting.
    """
    
    from app.services.groq_service import call_groq_api
    try:
        report = await call_groq_api(prompt, system_prompt="You are an expert college registrar and dean academic strategist.", max_tokens=600)
        return {"advisor_report": report}
    except Exception as e:
        return {
            "advisor_report": f"Academic strategic analysis is currently loaded dynamically. Fallback action plan: Maintain a minimum of 75% attendance, dedicate 10 hours a week to self-study, and resolve backlogs immediately. (Error: {str(e)})"
        }
