from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.course import CourseCreate, CourseUpdate, CourseResponse
from app.services import course_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/courses", tags=["Courses"])


@router.post("/", response_model=CourseResponse, status_code=201)
async def create_course(course_data: CourseCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await course_service.create_course(db, course_data)


@router.get("/", response_model=List[CourseResponse])
async def get_courses(skip: int = 0, limit: int = 10, department: str = None, semester_number: int = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await course_service.get_all_courses(db, skip, limit, department, semester_number)


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(course_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await course_service.get_course_by_id(db, course_id)


@router.put("/{course_id}", response_model=CourseResponse)
async def update_course(course_id: int, course_data: CourseUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await course_service.update_course(db, course_id, course_data)


@router.delete("/{course_id}")
async def delete_course(course_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await course_service.delete_course(db, course_id)
