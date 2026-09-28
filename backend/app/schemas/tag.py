from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class TagBase(BaseModel):
    name: str = Field(..., max_length=60)
    slug: str = Field(..., max_length=80)


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=60)
    slug: Optional[str] = Field(None, max_length=80)


class TagResponse(TagBase):
    id: int

    model_config = ConfigDict(from_attributes=True)

