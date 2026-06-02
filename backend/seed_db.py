import asyncio
import sys
from passlib.context import CryptContext

from app.database.session import AsyncSessionLocal, init_db
from app.models.user import User
from app.models.student import Student
from sqlalchemy import select

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed():
    # Make sure tables are created
    await init_db()
    
    async with AsyncSessionLocal() as db:
        # Check if Admin already exists
        admin_res = await db.execute(select(User).where(User.email == "admin@sms.com"))
        if not admin_res.scalar_one_or_none():
            admin_user = User(
                username="admin",
                email="admin@sms.com",
                password_hash=pwd_context.hash("admin123"),
                role="admin"
            )
            db.add(admin_user)
            print("Admin user seeded: admin@sms.com / admin123")
        else:
            print("Admin user already exists")

        # Check if ani@gmail.com Admin already exists
        ani_res = await db.execute(select(User).where(User.email == "ani@gmail.com"))
        if not ani_res.scalar_one_or_none():
            ani_user = User(
                username="ani",
                email="ani@gmail.com",
                password_hash=pwd_context.hash("admin123"),
                role="admin"
            )
            db.add(ani_user)
            print("Old Admin user seeded: ani@gmail.com / admin123")
        else:
            print("Old Admin user already exists")

        # Check if Student user already exists
        student_user_res = await db.execute(select(User).where(User.email == "anish@gmail.com"))
        if not student_user_res.scalar_one_or_none():
            student_user = User(
                username="anish",
                email="anish@gmail.com",
                password_hash=pwd_context.hash("anish123"),
                role="student"
            )
            db.add(student_user)
            print("Student user seeded: anish@gmail.com / anish123")
        else:
            print("Student user already exists")

        # Check if Student profile already exists
        student_profile_res = await db.execute(select(Student).where(Student.email == "anish@gmail.com"))
        if not student_profile_res.scalar_one_or_none():
            student_profile = Student(
                name="Anish K S",
                age=21,
                gender="Male",
                department="Computer Science",
                year=3,
                section="A",
                email="anish@gmail.com",
                phone="9876543210",
                address="123 Academic Lane, Bangalore",
                blood_group="O+",
                guardian_name="Srinivas",
                guardian_phone="9876543211",
                is_active=True
            )
            db.add(student_profile)
            print("Student profile seeded for Anish K S")
        else:
            print("Student profile already exists")

        await db.commit()

if __name__ == "__main__":
    asyncio.run(seed())
