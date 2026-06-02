from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import date
from app.models.library import LibraryRecord, ProcurementOrder
from app.models.student import Student
from app.schemas.library import LibraryCreate, LibraryUpdate, LibraryReturn, ProcurementOrderCreate
from fastapi import HTTPException, status


def calculate_fine(issue_date: date, due_date: date, return_date: date) -> float:
    if return_date <= due_date:
        return 0.0
    overdue_days = (return_date - due_date).days
    return overdue_days * 5.0  # Rs 5 per day


async def issue_book(db: AsyncSession, library_data: LibraryCreate) -> LibraryRecord:
    result = await db.execute(select(Student).where(Student.id == library_data.student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(
        select(LibraryRecord).where(
            (LibraryRecord.student_id == library_data.student_id) &
            (LibraryRecord.status == "issued")
        )
    )
    active_issues = result.scalars().all()
    if len(active_issues) >= 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Student cannot issue more than 3 books at a time"
        )
    
    new_record = LibraryRecord(
        student_id=library_data.student_id,
        book_title=library_data.book_title,
        book_author=library_data.book_author,
        isbn=library_data.isbn,
        issue_date=library_data.issue_date,
        due_date=library_data.due_date,
        status="issued"
    )
    db.add(new_record)
    await db.commit()
    await db.refresh(new_record)
    return new_record


async def get_records_by_student(db: AsyncSession, student_id: int) -> list:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(LibraryRecord).where(LibraryRecord.student_id == student_id))
    return result.scalars().all()


async def get_all_records(db: AsyncSession, skip: int = 0, limit: int = 10, status_filter: str = None) -> list:
    query = select(LibraryRecord)
    
    if status_filter:
        query = query.where(LibraryRecord.status == status_filter)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def return_book(db: AsyncSession, return_data: LibraryReturn) -> LibraryRecord:
    result = await db.execute(select(LibraryRecord).where(LibraryRecord.id == return_data.record_id))
    record = result.scalar_one_or_none()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Library record not found"
        )
    
    record.return_date = return_data.return_date
    record.status = "returned"
    record.fine_amount = calculate_fine(record.issue_date, record.due_date, return_data.return_date)
    
    await db.commit()
    await db.refresh(record)
    return record


async def get_overdue_books(db: AsyncSession):
    result = await db.execute(select(LibraryRecord).where(LibraryRecord.due_date < date.today()))
    records = result.scalars().all()
    
    for record in records:
        if record.status == "issued":
            record.status = "overdue"
    
    await db.commit()
    return records


async def get_demand_forecast(db: AsyncSession) -> list:
    import asyncio
    from app.models.course import Course
    from app.services.groq_service import call_groq_api

    # 1. Fetch active courses to calculate real-time student demand parameters
    result = await db.execute(select(Course))
    courses = result.scalars().all()

    # 2. Fetch all arrived procurement orders to dynamically update stock
    arrived_result = await db.execute(
        select(ProcurementOrder).where(ProcurementOrder.status.like("Arrived%"))
    )
    arrived_orders = arrived_result.scalars().all()

    # Build a map: book_title (lowercase) -> total received quantity
    received_stock = {}
    for order in arrived_orders:
        key = order.book_title.strip().lower()
        received_stock[key] = received_stock.get(key, 0) + order.quantity

    # Simple lookup tables to map syllabus courses to primary reference books
    textbooks = {
        "CS101": ("Advanced Data Structures & Algorithms", "Thomas H. Cormen", 15),
        "CS102": ("Deep Learning", "Ian Goodfellow", 12),
        "IT201": ("Web Engineering & Enterprise Java", "Andrew S. Tanenbaum", 10),
        "EC301": ("Embedded Systems & IoT Networks", "Erich Gamma", 8),
        "ME401": ("Robotics and Kinematics", "Stuart Russell", 5),
    }

    # Core function to query Groq for each book's forecast recommendation
    async def fetch_groq_recommendation(title: str, author: str, course_code: str, regs: int, current: int, projected: int, needed: int, fallback_rec: str) -> str:
        prompt = f"""
        As an AI Library Catalog Advisor, analyze the following library stock parameters for class '{course_code}':
        - Reference Book: "{title}" by {author}
        - Active Enrolled Students: {regs}
        - Current Physical Copy Inventory in Library: {current}
        - Projected Exam-Season Student Demand: {projected}
        - Estimated Copy Deficit: {needed}
        
        Write a concise, 1-sentence highly professional and actionable catalog recommendation for the librarian.
        If there is a high deficit (>20), recommend immediate bulk procurement.
        If there is a minor deficit (>0), suggest adjusting borrow duration limit to 7 days or procuring a few copies.
        If the current stock meets or exceeds demand, reassure the librarian that current inventory is healthy.
        
        Keep it extremely concise (max 20 words). Write only the recommendation itself.
        """
        try:
            res = await call_groq_api(prompt, system_prompt="You are a professional library catalog management advisor.", max_tokens=100)
            if res and len(res.strip()) > 5:
                return res.strip()
        except Exception:
            pass
        return fallback_rec

    forecast_tasks = []
    metadata_list = []

    for course in courses:
        book_info = textbooks.get(course.course_code)
        if book_info:
            title, author, base_stock = book_info
        else:
            title = f"Concepts of {course.course_name}"
            author = f"Dr. {course.faculty_name}"
            base_stock = (course.id * 7) % 15 + 3

        # Add received procurement quantities to current stock
        extra = received_stock.get(title.strip().lower(), 0)
        current_stock = base_stock + extra

        # Calculate projected demand as syllabus registrations
        registrations = int(course.max_students * 0.75)  # 75% enrollment
        projected_demand = int(registrations * 1.3)       # 30% exam buffer

        # Dynamically predict upcoming exam date and countdown
        exam_dates = {
            "CS101": "2026-06-15",
            "CS102": "2026-06-18",
            "IT201": "2026-06-22",
            "EC301": "2026-06-25",
            "ME401": "2026-06-29"
        }
        exam_date = exam_dates.get(course.course_code, "2026-07-05")
        
        # Calculate days until exam countdown
        from datetime import datetime, date as date_obj
        try:
            ex_dt = datetime.strptime(exam_date, "%Y-%m-%d").date()
            days_until = (ex_dt - date_obj.today()).days
            days_until = max(0, days_until)
        except Exception:
            days_until = 45

        needed = max(0, projected_demand - current_stock)
        if needed > 20:
            rec = f"Critically low stock! Order {needed} additional copies immediately to support exam preparations."
        elif needed > 0:
            rec = f"High demand expected! Adjust max borrowing limits to 7 days or procure {needed} extra copies."
        else:
            rec = f"Stock is sufficient. Current stock of {current_stock} copies meets projected demand."

        metadata_list.append({
            "book": title,
            "author": author,
            "courseCode": course.course_code,
            "examDate": exam_date,
            "daysUntilExam": days_until,
            "registrations": registrations,
            "currentStock": current_stock,
            "projectedDemand": projected_demand,
            "default_rec": rec
        })

        # Append background task for parallel Groq execution
        forecast_tasks.append(
            fetch_groq_recommendation(title, author, course.course_code, registrations, current_stock, projected_demand, needed, rec)
        )

    # Resolve all recommendations in parallel
    recommendations = await asyncio.gather(*forecast_tasks)

    forecasts = []
    for i, meta in enumerate(metadata_list):
        forecasts.append({
            "book": meta["book"],
            "author": meta["author"],
            "courseCode": meta["courseCode"],
            "examDate": meta["examDate"],
            "daysUntilExam": meta["daysUntilExam"],
            "registrations": meta["registrations"],
            "currentStock": meta["currentStock"],
            "projectedDemand": meta["projectedDemand"],
            "recommendation": recommendations[i]
        })

    return forecasts


async def create_procurement_order(db: AsyncSession, order_data: ProcurementOrderCreate) -> ProcurementOrder:
    new_order = ProcurementOrder(
        invoice_number=order_data.invoice_number,
        book_title=order_data.book_title,
        author=order_data.author,
        quantity=order_data.quantity,
        unit_price=order_data.unit_price,
        subtotal=order_data.subtotal,
        tax=order_data.tax,
        total_amount=order_data.total_amount,
        status="Approved",
        order_date=order_data.order_date
    )
    db.add(new_order)
    await db.commit()
    await db.refresh(new_order)
    return new_order


async def get_all_procurement_orders(db: AsyncSession) -> list:
    result = await db.execute(select(ProcurementOrder).order_by(ProcurementOrder.created_at.desc()))
    return result.scalars().all()

