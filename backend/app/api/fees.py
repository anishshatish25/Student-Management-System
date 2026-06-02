from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.fee import FeeCreate, FeeUpdate, FeeResponse, FeePayment
from app.services import fee_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/fees", tags=["Fees"])


@router.post("/", response_model=FeeResponse, status_code=201)
async def create_fee(fee_data: FeeCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.create_fee_record(db, fee_data)


@router.get("/", response_model=List[FeeResponse])
async def get_all_fees(skip: int = 0, limit: int = 10, status: str = None, fee_type: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.get_all_fees(db, skip, limit, status, fee_type)


@router.get("/overdue")
async def get_overdue_fees(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.get_overdue_fees(db)


@router.get("/stats")
async def get_fee_stats(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.get_fee_stats(db)


@router.get("/student/{student_id}", response_model=List[FeeResponse])
async def get_fees_by_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.get_fees_by_student(db, student_id)


@router.get("/summary/{student_id}")
async def get_fee_summary(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.get_fee_summary(db, student_id)


@router.post("/pay", response_model=FeeResponse)
async def pay_fee(payment_data: FeePayment, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await fee_service.pay_fee(db, payment_data)


@router.put("/{fee_id}", response_model=FeeResponse)
async def update_fee(fee_id: int, fee_data: FeeUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.models.fee import Fee
    from sqlalchemy import select
    result = await db.execute(select(Fee).where(Fee.id == fee_id))
    fee = result.scalar_one_or_none()
    if not fee:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee not found")
    update_obj = fee_data.dict(exclude_unset=True)
    for key, value in update_obj.items():
        setattr(fee, key, value)
    await db.commit()
    await db.refresh(fee)
    return fee
