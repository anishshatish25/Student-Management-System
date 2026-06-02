from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class PlacementCreate(BaseModel):
    student_id: int
    company_name: str
    job_role: str
    package_lpa: float
    placement_date: date
    offer_type: str  # on-campus, off-campus, internship
    location: str
    status: str = "pending"


class PlacementUpdate(BaseModel):
    student_id: Optional[int] = None
    company_name: Optional[str] = None
    job_role: Optional[str] = None
    package_lpa: Optional[float] = None
    placement_date: Optional[date] = None
    offer_type: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None


class PlacementResponse(BaseModel):
    id: int
    student_id: int
    company_name: str
    job_role: str
    package_lpa: float
    placement_date: date
    offer_type: str
    location: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
