import uuid
from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ContactCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    subject: Optional[str] = Field(None, max_length=255)
    message: str = Field(..., min_length=1)


class ContactCreateResponse(BaseModel):
    message: str


class ContactMessageResponse(BaseModel):
    id: uuid.UUID
    name: str
    email: str
    subject: Optional[str]
    message: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

