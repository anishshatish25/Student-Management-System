import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from contextlib import asynccontextmanager

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    if os.name == 'nt':
        # On Windows, default to a local SQLite database for out-of-the-box operation
        DATABASE_URL = "sqlite+aiosqlite:///./studentdb.db"
    else:
        # In Docker/Linux, default to the postgres service
        DATABASE_URL = "postgresql+asyncpg://postgres:postgres@db:5432/studentdb"

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    future=True,
)

AsyncSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

Base = declarative_base()


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
