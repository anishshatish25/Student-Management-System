import asyncio, sys
sys.path.insert(0, '/app')
from app.database.session import AsyncSessionLocal
from app.models.student import Student
from sqlalchemy import select

async def main():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Student).order_by(Student.id))
        students = result.scalars().all()
        print(f"{'ID':<5} {'Name':<25} {'Dept':<15} {'Year':<5}")
        print("-" * 55)
        for s in students:
            print(f"{s.id:<5} {s.name:<25} {s.department:<15} {s.year:<5}")
        print(f"\nTotal students in DB: {len(students)}")

asyncio.run(main())
