import asyncio, sys
sys.path.insert(0, '/app')
from app.database.session import AsyncSessionLocal
from app.models.user import User
from sqlalchemy import select
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def main():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email.in_(['anish@gmail.com', 'nanda@gmail.com', 'nan@gmail.com', 'Nanda@gmail.com'])))
        users = result.scalars().all()
        for u in users:
            tests = ['anish', 'AnishKS', 'anishks', 'nanda', 'NandaS', 'nandas', 'Nanda', 'Anish']
            for t in tests:
                try:
                    ok = pwd_context.verify(t, u.hashed_password)
                    if ok:
                        print(f'{u.email}: password is "{t}"')
                        break
                except Exception as e:
                    pass
            else:
                print(f'{u.email}: password NOT found in common guesses')

asyncio.run(main())
