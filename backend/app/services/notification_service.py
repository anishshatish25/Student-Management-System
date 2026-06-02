from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.notification import Notification
from app.schemas.notification import NotificationCreate, NotificationUpdate
from fastapi import HTTPException, status


async def create_notification(db: AsyncSession, notification_data: NotificationCreate) -> Notification:
    new_notification = Notification(
        title=notification_data.title,
        message=notification_data.message,
        notification_type=notification_data.notification_type,
        target_department=notification_data.target_department,
        created_by=notification_data.created_by,
        expires_at=notification_data.expires_at
    )
    db.add(new_notification)
    await db.commit()
    await db.refresh(new_notification)
    return new_notification


async def get_all_notifications(db: AsyncSession, skip: int = 0, limit: int = 10, notification_type: str = None, is_active: bool = True) -> list:
    query = select(Notification).where(Notification.is_active == is_active)
    
    if notification_type:
        query = query.where(Notification.notification_type == notification_type)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_notifications_for_department(db: AsyncSession, department: str) -> list:
    result = await db.execute(
        select(Notification).where(
            (Notification.target_department == department) |
            (Notification.target_department == None) &
            (Notification.is_active == True)
        )
    )
    return result.scalars().all()


async def deactivate_notification(db: AsyncSession, notification_id: int) -> dict:
    result = await db.execute(select(Notification).where(Notification.id == notification_id))
    notification = result.scalar_one_or_none()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    notification.is_active = False
    await db.commit()
    return {"message": "Notification deactivated"}


async def get_notification_by_id(db: AsyncSession, notification_id: int) -> Notification:
    result = await db.execute(select(Notification).where(Notification.id == notification_id))
    notification = result.scalar_one_or_none()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    return notification
