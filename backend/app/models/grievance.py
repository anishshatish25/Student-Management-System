from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database.session import Base


def analyze_grievance_ai_cached(subject: str, description: str, category: str, priority: str):
    text = f"{subject} {description}".lower()
    
    # 1. Sentiment analysis
    critical_keywords = [
        "broken", "leak", "overflow", "flooding", "water", "plumbing", "ac",
        "power", "electricity", "dark", "wire", "shock", "fire",
        "harass", "bully", "threat", "ragging", "steal", "theft", "stole",
        "security", "guard", "stranger", "unsafe", "danger", "emergency", "hurt"
    ]
    
    angry_keywords = [
        "worst", "terrible", "awful", "frustrated", "angry", "useless", 
        "immediately", "pathetic", "hate", "disgusting", "unacceptable"
    ]
    
    sentiment = "Neutral / Inquiring"
    urgency = priority.lower()
    
    has_critical = any(kw in text for kw in critical_keywords)
    has_angry = any(kw in text for kw in angry_keywords)
    
    if has_critical:
        sentiment = "Highly Frustrated / Urgent"
        urgency = "high"
    elif has_angry:
        sentiment = "Frustrated"
        if urgency == "low":
            urgency = "medium"
            
    # 2. Routing to supervisor
    dept = category.lower()
    if dept == "hostel":
        supervisor = "Col. R. K. Singh (Hostel Warden)"
        phone = "+91 98765 43210"
        if "plumbing" in text or "leak" in text or "water" in text:
            supervisor = "Mr. Amit Kumar (Chief Plumber)"
            phone = "+91 98765 11111"
        elif "electricity" in text or "power" in text or "wire" in text:
            supervisor = "Mr. Suresh Ram (Electrical Supervisor)"
            phone = "+91 98765 22222"
    elif dept == "ragging" or "harass" in text or "threat" in text:
        supervisor = "Dr. Sandeep Mehta (Anti-Ragging Squad Chief)"
        phone = "+91 98765 55555"
    elif dept == "fees":
        supervisor = "Mrs. Neeta Sharma (Accounts Officer)"
        phone = "+91 98765 33333"
    elif dept == "academic":
        supervisor = "Prof. Manoj Tyagi (Dean Academics)"
        phone = "+91 98765 44444"
    else:
        supervisor = "Mr. Vijay Gopal (General Supervisor)"
        phone = "+91 98765 99999"
        
    return sentiment, urgency, supervisor, phone


class Grievance(Base):
    __tablename__ = "grievances"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    category = Column(String(50), nullable=False)  # academic, hostel, fees, ragging, other
    subject = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(String(10), default="medium", nullable=False)  # low, medium, high
    status = Column(String(20), default="open", nullable=False)  # open, in_progress, resolved, closed
    resolved_by = Column(String(100), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    admin_remarks = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Live DB columns storing Groq dispatch evaluations
    ai_sentiment_col = Column(String(100), nullable=True)
    ai_supervisor_col = Column(String(100), nullable=True)
    ai_supervisor_phone_col = Column(String(50), nullable=True)

    @property
    def ai_sentiment(self):
        if self.ai_sentiment_col:
            return self.ai_sentiment_col
        sentiment, _, _, _ = analyze_grievance_ai_cached(self.subject, self.description, self.category, self.priority)
        return sentiment

    @property
    def ai_supervisor(self):
        if self.ai_supervisor_col:
            return self.ai_supervisor_col
        _, _, supervisor, _ = analyze_grievance_ai_cached(self.subject, self.description, self.category, self.priority)
        return supervisor

    @property
    def ai_supervisor_phone(self):
        if self.ai_supervisor_phone_col:
            return self.ai_supervisor_phone_col
        _, _, _, phone = analyze_grievance_ai_cached(self.subject, self.description, self.category, self.priority)
        return phone
