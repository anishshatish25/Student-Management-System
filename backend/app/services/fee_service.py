from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import date
from app.models.fee import Fee
from app.models.student import Student
from app.schemas.fee import FeeCreate, FeeUpdate, FeePayment
from fastapi import HTTPException, status


async def create_fee_record(db: AsyncSession, fee_data: FeeCreate) -> Fee:
    result = await db.execute(select(Student).where(Student.id == fee_data.student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    new_fee = Fee(
        student_id=fee_data.student_id,
        fee_type=fee_data.fee_type,
        amount=fee_data.amount,
        due_date=fee_data.due_date,
        status=fee_data.status,
        payment_mode=fee_data.payment_mode,
        receipt_number=fee_data.receipt_number,
        remarks=fee_data.remarks
    )
    db.add(new_fee)
    await db.commit()
    await db.refresh(new_fee)
    return new_fee


async def get_fees_by_student(db: AsyncSession, student_id: int) -> list:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(Fee).where(Fee.student_id == student_id))
    return result.scalars().all()


async def get_all_fees(db: AsyncSession, skip: int = 0, limit: int = 10, status_filter: str = None, fee_type: str = None) -> list:
    query = select(Fee)
    
    if status_filter:
        query = query.where(Fee.status == status_filter)
    if fee_type:
        query = query.where(Fee.fee_type == fee_type)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def pay_fee(db: AsyncSession, fee_data: FeePayment) -> Fee:
    result = await db.execute(select(Fee).where(Fee.id == fee_data.fee_id))
    fee = result.scalar_one_or_none()
    
    if not fee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fee record not found"
        )
    
    fee.status = "paid"
    fee.paid_date = date.today()
    fee.payment_mode = fee_data.payment_mode
    import random
    fee.receipt_number = fee_data.receipt_number or f"REC-COLL-{fee.id}-{random.randint(10000, 99999)}"
    
    await db.commit()
    await db.refresh(fee)
    return fee


async def get_fee_summary(db: AsyncSession, student_id: int) -> dict:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(Fee).where(Fee.student_id == student_id))
    fees = result.scalars().all()
    
    total_due = sum(f.amount for f in fees if f.status in ["pending", "overdue"])
    total_paid = sum(f.amount for f in fees if f.status == "paid")
    pending_count = len([f for f in fees if f.status == "pending"])
    
    return {
        "total_due": total_due,
        "total_paid": total_paid,
        "pending_count": pending_count
    }


async def get_overdue_fees(db: AsyncSession):
    result = await db.execute(select(Fee).where(Fee.due_date < date.today()))
    fees = result.scalars().all()
    
    for fee in fees:
        if fee.status == "pending":
            fee.status = "overdue"
    
    await db.commit()
    return fees


async def get_fee_stats(db: AsyncSession) -> dict:
    today = date.today()
    # Check for pending fees that are past their due date and transition them to overdue
    result = await db.execute(select(Fee).where(Fee.due_date < today, Fee.status == "pending"))
    pending_overdue = result.scalars().all()
    if pending_overdue:
        for fee in pending_overdue:
            fee.status = "overdue"
        await db.commit()
        
    # Aggregate stats across all fee invoices
    result = await db.execute(select(Fee))
    all_fees = result.scalars().all()
    
    total_collected = sum(f.amount for f in all_fees if f.status == "paid")
    pending_receivables = sum(f.amount for f in all_fees if f.status == "pending")
    overdue_debt = sum(f.amount for f in all_fees if f.status == "overdue")
    
    return {
        "total_collected": total_collected,
        "pending_receivables": pending_receivables,
        "overdue_debt": overdue_debt
    }

