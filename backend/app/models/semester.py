from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database.session import Base


class Semester(Base):
    __tablename__ = "semesters"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    semester_number = Column(Integer, nullable=False)  # 1-8
    academic_year = Column(String(20), nullable=False)  # e.g., "2024-25"
    cgpa = Column(Float, nullable=True)
    sgpa = Column(Float, nullable=True)
    total_credits = Column(Integer, nullable=True)
    earned_credits = Column(Integer, nullable=True)
    result = Column(String(20), default="pending", nullable=False)  # pass, fail, pending
    backlog_count = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
