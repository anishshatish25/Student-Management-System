from sqlalchemy import Column, Integer, String, Float, DateTime, Date, ForeignKey
from sqlalchemy.sql import func
from app.database.session import Base


class Placement(Base):
    __tablename__ = "placements"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    company_name = Column(String(150), nullable=False)
    job_role = Column(String(100), nullable=False)
    package_lpa = Column(Float, nullable=False)
    placement_date = Column(Date, nullable=False)
    offer_type = Column(String(20), nullable=False)  # on-campus, off-campus, internship
    location = Column(String(100), nullable=False)
    status = Column(String(20), default="pending", nullable=False)  # selected, rejected, pending, offer_accepted
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
