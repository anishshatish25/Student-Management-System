from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.notification import NotificationCreate, NotificationUpdate, NotificationResponse
from app.services import notification_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.post("/", response_model=NotificationResponse, status_code=201)
async def create_notification(notification_data: NotificationCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await notification_service.create_notification(db, notification_data)


@router.get("/", response_model=List[NotificationResponse])
async def get_notifications(skip: int = 0, limit: int = 10, notification_type: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await notification_service.get_all_notifications(db, skip, limit, notification_type)


@router.get("/department/{department}", response_model=List[NotificationResponse])
async def get_notifications_for_department(department: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await notification_service.get_notifications_for_department(db, department)


@router.put("/{notification_id}/deactivate")
async def deactivate_notification(notification_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await notification_service.deactivate_notification(db, notification_id)