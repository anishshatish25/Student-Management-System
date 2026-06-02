from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class HostelCreate(BaseModel):
    hostel_name: str
    room_number: str
    room_type: str  # single, double, triple
    floor_number: int
    block: str
    monthly_rent: float


class HostelUpdate(BaseModel):
    hostel_name: Optional[str] = None
    room_number: Optional[str] = None
    room_type: Optional[str] = None
    floor_number: Optional[int] = None
    block: Optional[str] = None
    monthly_rent: Optional[float] = None
    is_occupied: Optional[bool] = None


class HostelResponse(BaseModel):
    id: int
    hostel_name: str
    room_number: str
    room_type: str
    student_id: Optional[int]
    floor_number: int
    block: str
    monthly_rent: float
    is_occupied: bool
    allotment_date: Optional[date]
    vacating_date: Optional[date]
    created_at: datetime

    class Config:
        from_attributes = True


class HostelAllotment(BaseModel):
    student_id: int
    hostel_id: int
    allotment_date: date


class RoommateAllotment(BaseModel):
    student1_id: int
    student2_id: int
    room1_id: int
    room2_id: Optional[int] = None
    allotment_date: date

