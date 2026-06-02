from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class LibraryCreate(BaseModel):
    student_id: int
    book_title: str
    book_author: str
    isbn: str
    issue_date: date
    due_date: date


class LibraryUpdate(BaseModel):
    student_id: Optional[int] = None
    book_title: Optional[str] = None
    book_author: Optional[str] = None
    isbn: Optional[str] = None
    issue_date: Optional[date] = None
    due_date: Optional[date] = None
    return_date: Optional[date] = None
    fine_amount: Optional[float] = None
    status: Optional[str] = None


class LibraryResponse(BaseModel):
    id: int
    student_id: int
    book_title: str
    book_author: str
    isbn: str
    issue_date: date
    due_date: date
    return_date: Optional[date]
    fine_amount: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class LibraryReturn(BaseModel):
    record_id: int
    return_date: date
    fine_amount: float = 0.0


class ProcurementOrderCreate(BaseModel):
    invoice_number: str
    book_title: str
    author: str
    quantity: int
    unit_price: float
    subtotal: float
    tax: float
    total_amount: float
    order_date: date


class ProcurementOrderResponse(BaseModel):
    id: int
    invoice_number: str
    book_title: str
    author: str
    quantity: int
    unit_price: float
    subtotal: float
    tax: float
    total_amount: float
    status: str
    order_date: date
    created_at: datetime

    class Config:
        from_attributes = True

