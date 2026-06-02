from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class GrievanceCreate(BaseModel):
    student_id: int
    category: str  # academic, hostel, fees, ragging, other
    subject: str
    description: str
    priority: str = "medium"  # low, medium, high


class GrievanceUpdate(BaseModel):
    category: Optional[str] = None
    subject: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    admin_remarks: Optional[str] = None
    resolved_by: Optional[str] = None


class GrievanceResponse(BaseModel):
    id: int
    student_id: int
    category: str
    subject: str
    description: str
    priority: str
    status: str
    resolved_by: Optional[str]
    resolved_at: Optional[datetime]
    admin_remarks: Optional[str]
    created_at: datetime
    ai_sentiment: Optional[str] = None
    ai_supervisor: Optional[str] = None
    ai_supervisor_phone: Optional[str] = None

    class Config:
        from_attributes = True
