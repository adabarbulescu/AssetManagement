"""
Seed script — run with: python seed.py
Creates admin + manager + viewer users, 10 sample assets, and audit entries.
"""
import asyncio
from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from app.core.config import settings
from app.core.database import Base
from app.core.security import hash_password
from app.models.asset import Asset, AssetCategory, AssetStatus
from app.models.audit_log import AuditLog
from app.models.user import User, UserRole

engine = create_async_engine(settings.DATABASE_URL)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

USERS = [
    {"email": "admin@example.com", "full_name": "Admin User", "password": "admin1234", "role": UserRole.admin},
    {"email": "manager@example.com", "full_name": "Jane Manager", "password": "manager1234", "role": UserRole.manager},
    {"email": "viewer@example.com", "full_name": "Bob Viewer", "password": "viewer1234", "role": UserRole.viewer},
]

ASSETS = [
    {"name": "MacBook Pro 16\"", "category": AssetCategory.hardware, "status": AssetStatus.active, "serial_number": "MBP-001", "location": "Office A"},
    {"name": "Dell Monitor 27\"", "category": AssetCategory.hardware, "status": AssetStatus.active, "serial_number": "MON-001", "location": "Office A"},
    {"name": "Adobe Creative Cloud", "category": AssetCategory.software, "status": AssetStatus.active, "serial_number": "ACC-2024", "location": "Remote"},
    {"name": "Standing Desk", "category": AssetCategory.furniture, "status": AssetStatus.active, "location": "Office B"},
    {"name": "Company Vehicle — Toyota Hilux", "category": AssetCategory.vehicle, "status": AssetStatus.active, "serial_number": "VEH-001", "location": "Parking"},
    {"name": "iPhone 15 Pro", "category": AssetCategory.hardware, "status": AssetStatus.active, "serial_number": "IPH-001", "location": "Field"},
    {"name": "Slack Business+", "category": AssetCategory.software, "status": AssetStatus.active, "location": "Remote"},
    {"name": "HP LaserJet Printer", "category": AssetCategory.hardware, "status": AssetStatus.maintenance, "serial_number": "PRN-001", "location": "Office A"},
    {"name": "Ergonomic Chair", "category": AssetCategory.furniture, "status": AssetStatus.active, "location": "Office B"},
    {"name": "Legacy Server Rack", "category": AssetCategory.hardware, "status": AssetStatus.retired, "serial_number": "SRV-001", "location": "Server Room"},
]


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as db:
        users = []
        for u in USERS:
            user = User(
                email=u["email"],
                full_name=u["full_name"],
                hashed_password=hash_password(u["password"]),
                role=u["role"],
            )
            db.add(user)
            users.append(user)
        await db.flush()

        for i, a in enumerate(ASSETS):
            asset = Asset(**a, assigned_to=users[i % 2].id)
            db.add(asset)
        await db.flush()

        db.add(AuditLog(user_id=users[0].id, action="LOGIN", resource="user", resource_id=users[0].id, detail="Seed login"))
        db.add(AuditLog(user_id=users[0].id, action="CREATE", resource="user", resource_id=users[1].id, detail="Created manager"))
        db.add(AuditLog(user_id=users[1].id, action="CREATE", resource="asset", resource_id=1, detail="MacBook Pro 16\""))

        await db.commit()
        print("✅ Seed complete.")
        print("  admin@example.com   / admin1234   (admin)")
        print("  manager@example.com / manager1234 (manager)")
        print("  viewer@example.com  / viewer1234  (viewer)")


if __name__ == "__main__":
    asyncio.run(seed())
