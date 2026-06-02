from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
from app.models.grievance import Grievance
from app.models.student import Student
from app.schemas.grievance import GrievanceCreate, GrievanceUpdate
from fastapi import HTTPException, status


async def raise_grievance(db: AsyncSession, grievance_data: GrievanceCreate) -> Grievance:
    result = await db.execute(select(Student).where(Student.id == grievance_data.student_id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    from app.models.grievance import analyze_grievance_ai_cached
    import json
    import logging
    logger = logging.getLogger(__name__)

    # Default heuristic backup values
    sentiment, urgency, supervisor, phone = analyze_grievance_ai_cached(
        grievance_data.subject, grievance_data.description, grievance_data.category, grievance_data.priority
    )
    
    # Securely call Groq API to dispatch
    from app.services.groq_service import call_groq_api
    prompt = f"""
    Analyze the following student grievance and return a JSON object with:
    1. "sentiment": One of 'Frustrated', 'Calm', 'Urgent', 'Very Angry', 'Neutral / Inquiring'
    2. "urgency": One of 'low', 'medium', 'high'
    3. "supervisor": The name of the routed supervisor from the following directory:
       - Hostel category: "Col. R. K. Singh (Hostel Warden)"
         * If description mentions plumbing/water/leak: "Mr. Amit Kumar (Chief Plumber)"
         * If description mentions AC/electricity/power/fan/sockets/wiring: "Mr. Suresh Ram (Electrical Supervisor)"
       - Ragging / Harassment / Safety / Threat category: "Dr. Sandeep Mehta (Anti-Ragging Squad Chief)"
       - Fees / Accounts / Refunds / Fine category: "Mrs. Neeta Sharma (Accounts Officer)"
       - Academic / Course / Exam / Syllabus category: "Prof. Manoj Tyagi (Dean Academics)"
       - Other general issues: "Mr. Vijay Gopal (General Supervisor)"
    4. "phone": The phone number of the selected supervisor matching the selected directory above (e.g. +91 98765 XXXXX).
    
    Grievance details:
    Subject: {grievance_data.subject}
    Description: {grievance_data.description}
    Category: {grievance_data.category}
    Priority: {grievance_data.priority}
    
    Return ONLY a single valid JSON block containing:
    {{
      "sentiment": "string",
      "urgency": "string",
      "supervisor": "string",
      "phone": "string"
    }}
    """
    
    try:
        response_text = await call_groq_api(prompt, system_prompt="You are a smart grievance dispatcher agent. Return ONLY a single raw valid JSON block.")
        # Extract JSON from markdown wrapper if any
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        data = json.loads(response_text)
        sentiment = data.get("sentiment", sentiment)
        urgency = data.get("urgency", urgency)
        supervisor = data.get("supervisor", supervisor)
        phone = data.get("phone", phone)
    except Exception as e:
        logger.warning(f"Groq Grievance AI Dispatcher error, falling back to heuristics: {e}")
    
    # Auto-escalation of priority to High if AI detected critical urgency
    resolved_priority = "high" if (urgency.lower() == "high" or grievance_data.priority == "high") else grievance_data.priority
    
    new_grievance = Grievance(
        student_id=grievance_data.student_id,
        category=grievance_data.category,
        subject=grievance_data.subject,
        description=grievance_data.description,
        priority=resolved_priority,
        status="open",
        ai_sentiment_col=sentiment,
        ai_supervisor_col=supervisor,
        ai_supervisor_phone_col=phone
    )
    db.add(new_grievance)
    
    # Map grievance categories to target departments for immediate notifications
    dept_map = {
        "hostel": "Hostel",
        "academic": "Academics",
        "fees": "Accounts",
        "ragging": "Welfare",
        "other": "General"
    }
    target_dept = dept_map.get(grievance_data.category.lower(), "General")
    
    # Create immediate routed notification
    from app.models.notification import Notification
    is_urgent = resolved_priority == "high" or grievance_data.category == "ragging"
    notif_type = "urgent" if is_urgent else "general"
    
    notif_title = f"🚨 URGENT Routed Grievance: {grievance_data.subject}" if is_urgent else f"📋 Routed Grievance: {grievance_data.subject}"
    notif_message = (
        f"Grievance raised under {grievance_data.category.upper()} has been routed by AI. "
        f"Sentiment: {sentiment}. Routed to supervisor: {supervisor} (Contact: {phone}). "
        f"Immediate action scheduled for {target_dept} department."
    )
    
    new_notification = Notification(
        title=notif_title,
        message=notif_message,
        notification_type=notif_type,
        target_department=target_dept,
        created_by="Grievance AI Dispatcher"
    )
    db.add(new_notification)
    
    await db.commit()
    await db.refresh(new_grievance)
    return new_grievance


async def get_grievances_by_student(db: AsyncSession, student_id: int) -> list:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(Grievance).where(Grievance.student_id == student_id))
    return result.scalars().all()


async def get_all_grievances(db: AsyncSession, skip: int = 0, limit: int = 10, status_filter: str = None, category: str = None, priority: str = None) -> list:
    query = select(Grievance)
    
    if status_filter:
        query = query.where(Grievance.status == status_filter)
    if category:
        query = query.where(Grievance.category == category)
    if priority:
        query = query.where(Grievance.priority == priority)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def update_grievance(db: AsyncSession, grievance_id: int, grievance_data: GrievanceUpdate) -> Grievance:
    result = await db.execute(select(Grievance).where(Grievance.id == grievance_id))
    grievance = result.scalar_one_or_none()
    
    if not grievance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Grievance not found"
        )
    
    update_data = grievance_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(grievance, key, value)
    
    if grievance.status == "resolved":
        grievance.resolved_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(grievance)
    return grievance


async def get_grievance_stats(db: AsyncSession) -> dict:
    result = await db.execute(select(Grievance))
    grievances = result.scalars().all()
    
    open_count = len([g for g in grievances if g.status == "open"])
    in_progress_count = len([g for g in grievances if g.status == "in_progress"])
    resolved_count = len([g for g in grievances if g.status == "resolved"])
    
    return {
        "open": open_count,
        "in_progress": in_progress_count,
        "resolved": resolved_count,
        "total": len(grievances)
    }
