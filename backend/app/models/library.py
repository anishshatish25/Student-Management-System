from sqlalchemy import Column, Integer, String, Float, DateTime, Date, ForeignKey
from sqlalchemy.sql import func
from app.database.session import Base


class LibraryRecord(Base):
    __tablename__ = "library_records"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    book_title = Column(String(200), nullable=False)
    book_author = Column(String(150), nullable=False)
    isbn = Column(String(20), nullable=False)
    issue_date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False)
    return_date = Column(Date, nullable=True)
    fine_amount = Column(Float, default=0.0, nullable=False)
    status = Column(String(20), default="issued", nullable=False)  # issued, returned, overdue
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class ProcurementOrder(Base):
    __tablename__ = "procurement_orders"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    invoice_number = Column(String(50), unique=True, nullable=False)
    book_title = Column(String(200), nullable=False)
    author = Column(String(150), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)
    tax = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(String(100), default="Approved", nullable=False)
    order_date = Column(Date, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

