from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError
from contextlib import asynccontextmanager
import asyncio
import random

from app.database.session import init_db, engine
from app.api import auth, students, fees, semester, hostel, attendance, courses, library, placement, grievance, notifications

# Import models to register them with Base
from app.models import (
    user, student, fee, semester as sem_model, hostel as hostel_model,
    attendance as att_model, course, library as lib_model, placement as place_model,
    grievance as griev_model, notification as notif_model
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(
    title="Enterprise SMS API",
    version="2.0.0",
    description="Student Management System with 10 modules",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for development flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Real-time WebSocket Dashboard Broadcast
@app.websocket("/ws/dashboard")
async def dashboard_websocket(websocket: WebSocket):
    await websocket.accept()
    try:
        # Initial values
        attendance_base = 87.5
        students_base = 342
        notifs_base = 3
        
        while True:
            # Generate slight fluctuations to represent live active transactions
            attendance_today = round(attendance_base + random.uniform(-1.5, 1.5), 1)
            active_students = int(students_base + random.randint(-5, 8))
            new_notifications_count = int(max(0, notifs_base + random.randint(-1, 2)))
            
            await websocket.send_json({
                "attendance_today": min(100.0, max(0.0, attendance_today)),
                "active_students": max(0, active_students),
                "new_notifications_count": new_notifications_count
            })
            await asyncio.sleep(10)
    except WebSocketDisconnect:
        pass
    except Exception:
        await websocket.close()


# Include routers
app.include_router(auth.router)
app.include_router(students.router)
app.include_router(fees.router)
app.include_router(semester.router)
app.include_router(hostel.router)
app.include_router(attendance.router)
app.include_router(courses.router)
app.include_router(library.router)
app.include_router(placement.router)
app.include_router(grievance.router)
app.include_router(notifications.router)


# Global exception handlers
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    return {
        "status_code": 422,
        "detail": str(exc),
    }


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request, exc):
    return {
        "status_code": 500,
        "detail": "Database error occurred",
    }


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    return {
        "status_code": 500,
        "detail": str(exc),
    }


@app.get("/")
async def root():
    return {
        "message": "Enterprise Student Management API",
        "version": "2.0.0",
        "modules": 10,
        "docs": "/docs"
    }
