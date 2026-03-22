from datetime import datetime

from pydantic import BaseModel

from app.models.asset import AssetCategory, AssetStatus


class AssetBase(BaseModel):
    name: str
    description: str | None = None
    category: AssetCategory
    status: AssetStatus = AssetStatus.active
    serial_number: str | None = None
    location: str | None = None
    assigned_to: int | None = None


class AssetCreate(AssetBase):
    pass


class AssetUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    category: AssetCategory | None = None
    status: AssetStatus | None = None
    serial_number: str | None = None
    location: str | None = None
    assigned_to: int | None = None


class AssetOut(AssetBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class AssetListResponse(BaseModel):
    items: list[AssetOut]
    total: int
    page: int
    page_size: int
    pages: int
