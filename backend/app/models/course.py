from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.database.session import Base


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    course_code = Column(String(20), unique=True, nullable=False, index=True)
    course_name = Column(String(150), nullable=False)
    department = Column(String(100), nullable=False)
    semester_number = Column(Integer, nullable=False)
    credits = Column(Integer, nullable=False)
    faculty_name = Column(String(100), nullable=False)
    faculty_email = Column(String(255), nullable=False)
    max_students = Column(Integer, default=60, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
