from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class StudentCreate(BaseModel):
    name: str
    age: int  # 1-100 validated in service
    gender: str
    department: str
    year: int  # 1-4
    section: str
    email: EmailStr
    phone: str
    address: str
    blood_group: str
    guardian_name: str
    guardian_phone: str


class StudentUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    department: Optional[str] = None
    year: Optional[int] = None
    section: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    guardian_name: Optional[str] = None
    guardian_phone: Optional[str] = None
    is_active: Optional[bool] = None


class StudentResponse(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    department: str
    year: int
    section: str
    email: str
    phone: str
    address: str
    blood_group: str
    guardian_name: str
    guardian_phone: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
