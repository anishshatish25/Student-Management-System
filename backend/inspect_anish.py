import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select
from app.models.student import Student
from app.models.user import User
from app.database.session import DATABASE_URL

async def main():
    engine = create_async_engine(DATABASE_URL, echo=False)
    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with session_factory() as session:
        # Check student
        res_stud = await session.execute(select(Student).where(Student.name.like("%ANISH%")))
        students = res_stud.scalars().all()
        print("--- Students with ANISH in Name ---")
        for s in students:
            print(f"ID: {s.id}, Name: {s.name}, Email: {s.email}, Gender: {s.gender}")
            
        # Check users
        res_user = await session.execute(select(User).where(User.email.like("%anish%")))
        users = res_user.scalars().all()
        print("\n--- Users with anish in Email ---")
        for u in users:
            print(f"ID: {u.id}, Username: {u.username}, Email: {u.email}, Role: {u.role}")

    await engine.dispose()

if __name__ == '__main__':
    asyncio.run(main())
