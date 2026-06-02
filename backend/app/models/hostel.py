from sqlalchemy import Column, Integer, String, Float, DateTime, Date, ForeignKey, Boolean
from sqlalchemy.sql import func
from app.database.session import Base


class Hostel(Base):
    __tablename__ = "hostels"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    hostel_name = Column(String(100), nullable=False)
    room_number = Column(String(20), nullable=False)
    room_type = Column(String(20), nullable=False)  # single, double, triple
    student_id = Column(Integer, ForeignKey("students.id"), nullable=True)
    floor_number = Column(Integer, nullable=False)
    block = Column(String(10), nullable=False)
    monthly_rent = Column(Float, nullable=False)
    is_occupied = Column(Boolean, default=False, nullable=False)
    allotment_date = Column(Date, nullable=True)
    vacating_date = Column(Date, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
