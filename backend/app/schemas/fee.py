from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class FeeCreate(BaseModel):
    student_id: int
    fee_type: str
    amount: float  # gt=0 validated in service
    due_date: date
    status: str = "pending"
    payment_mode: Optional[str] = None
    receipt_number: Optional[str] = None
    remarks: Optional[str] = None


class FeeUpdate(BaseModel):
    student_id: Optional[int] = None
    fee_type: Optional[str] = None
    amount: Optional[float] = None
    due_date: Optional[date] = None
    status: Optional[str] = None
    payment_mode: Optional[str] = None
    receipt_number: Optional[str] = None
    remarks: Optional[str] = None


class FeeResponse(BaseModel):
    id: int
    student_id: int
    fee_type: str
    amount: float
    due_date: date
    paid_date: Optional[date]
    status: str
    payment_mode: Optional[str]
    receipt_number: Optional[str]
    remarks: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class FeePayment(BaseModel):
    fee_id: int
    payment_mode: str
    student_id: Optional[int] = None
    receipt_number: Optional[str] = None
