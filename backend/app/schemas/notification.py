from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class NotificationCreate(BaseModel):
    title: str
    message: str
    notification_type: str  # fee_reminder, exam, event, general, placement
    target_department: Optional[str] = None
    created_by: str
    expires_at: Optional[datetime] = None


class NotificationUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    notification_type: Optional[str] = None
    target_department: Optional[str] = None
    is_active: Optional[bool] = None
    expires_at: Optional[datetime] = None


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    notification_type: str
    target_department: Optional[str]
    is_active: bool
    created_by: str
    created_at: datetime
    expires_at: Optional[datetime]

    class Config:
        from_attributes = True
