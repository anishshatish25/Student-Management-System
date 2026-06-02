from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class AttendanceCreate(BaseModel):
    student_id: int
    course_id: int
    date: date
    status: str  # present, absent, late
    marked_by: str
    remarks: Optional[str] = None


class AttendanceUpdate(BaseModel):
    student_id: Optional[int] = None
    course_id: Optional[int] = None
    date: Optional[date] = None
    status: Optional[str] = None
    marked_by: Optional[str] = None
    remarks: Optional[str] = None


class AttendanceResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    date: date
    status: str
    marked_by: str
    remarks: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class AttendanceSummary(BaseModel):
    student_id: int
    course_id: int
    total_classes: int
    present: int
    absent: int
    late: int
    percentage: float
