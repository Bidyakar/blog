import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class AuthorBase(BaseModel):
    name: str = Field(..., max_length=120)
    role: str = Field(..., max_length=120)
    bio: str
    avatar: Optional[str] = Field(None, alias="avatar_url")


class AuthorCreate(AuthorBase):
    pass


class AuthorUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=120)
    role: Optional[str] = Field(None, max_length=120)
    bio: Optional[str] = None
    avatar: Optional[str] = Field(None, alias="avatar_url")

    model_config = ConfigDict(populate_by_name=True)


class AuthorResponse(BaseModel):
    name: str
    role: str
    bio: str
    avatar: Optional[str] = None

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class AuthorDetailResponse(AuthorResponse):
    id: uuid.UUID
    postCount: Optional[int] = 0
