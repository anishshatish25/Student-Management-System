from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.placement import PlacementCreate, PlacementUpdate, PlacementResponse
from app.services import placement_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/placement", tags=["Placement"])


@router.post("/", response_model=PlacementResponse, status_code=201)
async def add_placement(placement_data: PlacementCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await placement_service.add_placement(db, placement_data)


@router.get("/", response_model=List[PlacementResponse])
async def get_placements(skip: int = 0, limit: int = 10, status: str = None, company_name: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await placement_service.get_all_placements(db, skip, limit, status, company_name)


@router.get("/student/{student_id}", response_model=List[PlacementResponse])
async def get_placements_by_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await placement_service.get_placements_by_student(db, student_id)


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await placement_service.get_placement_stats(db)


@router.put("/{placement_id}", response_model=PlacementResponse)
async def update_placement(placement_id: int, placement_data: PlacementUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await placement_service.update_placement_status(db, placement_id, placement_data)
