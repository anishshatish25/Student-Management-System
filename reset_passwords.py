import asyncio, sys
sys.path.insert(0, '/app')
from app.database.session import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def main():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.role == 'student'))
        students = result.scalars().all()
        
        updated = []
        for u in students:
            # password = lowercase username + "123"
            name_part = u.username.strip().lower().replace(' ', '')
            new_password = name_part + "123"
            # Correct column name is password_hash (not hashed_password)
            u.password_hash = pwd_context.hash(new_password)
            updated.append((u.username, u.email, new_password))
        
        await db.commit()
        
        print("=== STUDENT CREDENTIALS UPDATED (FIXED) ===")
        print(f"{'Username':<20} {'Email':<35} {'Password':<20}")
        print("-" * 75)
        for username, email, pw in sorted(updated, key=lambda x: x[0].lower()):
            print(f"{username:<20} {email:<35} {pw:<20}")
        print(f"\nTotal: {len(updated)} students updated")

asyncio.run(main())
