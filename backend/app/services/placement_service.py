from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.placement import Placement
from app.models.student import Student
from app.schemas.placement import PlacementCreate, PlacementUpdate
from fastapi import HTTPException, status


async def add_placement(db: AsyncSession, placement_data: PlacementCreate) -> Placement:
    result = await db.execute(select(Student).where(Student.id == placement_data.student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    new_placement = Placement(
        student_id=placement_data.student_id,
        company_name=placement_data.company_name,
        job_role=placement_data.job_role,
        package_lpa=placement_data.package_lpa,
        placement_date=placement_data.placement_date,
        offer_type=placement_data.offer_type,
        location=placement_data.location,
        status=placement_data.status
    )
    db.add(new_placement)
    await db.commit()
    await db.refresh(new_placement)
    return new_placement


async def get_placements_by_student(db: AsyncSession, student_id: int) -> list:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(Placement).where(Placement.student_id == student_id))
    return result.scalars().all()


async def get_all_placements(db: AsyncSession, skip: int = 0, limit: int = 10, status_filter: str = None, company_name: str = None) -> list:
    query = select(Placement)
    
    if status_filter:
        query = query.where(Placement.status == status_filter)
    if company_name:
        query = query.where(Placement.company_name.ilike(f"%{company_name}%"))
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def update_placement_status(db: AsyncSession, placement_id: int, placement_data: PlacementUpdate) -> Placement:
    result = await db.execute(select(Placement).where(Placement.id == placement_id))
    placement = result.scalar_one_or_none()
    
    if not placement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Placement record not found"
        )
    
    update_data = placement_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(placement, key, value)
    
    await db.commit()
    await db.refresh(placement)
    return placement


async def get_placement_stats(db: AsyncSession) -> dict:
    result = await db.execute(select(Placement))
    placements = result.scalars().all()
    
    total = len(placements)
    selected = len([p for p in placements if p.status == "selected"])
    rejected = len([p for p in placements if p.status == "rejected"])
    
    companies = {}
    for placement in placements:
        companies[placement.company_name] = companies.get(placement.company_name, 0) + 1
    
    packages = [p.package_lpa for p in placements if p.status == "selected"]
    avg_package = sum(packages) / len(packages) if packages else 0
    
    return {
        "total": total,
        "selected": selected,
        "rejected": rejected,
        "avg_package": avg_package,
        "by_company": companies
    }
