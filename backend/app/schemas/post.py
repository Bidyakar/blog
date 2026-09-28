import uuid
from typing import List, Optional, Union
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.author import AuthorResponse


class PostAuthorBasic(BaseModel):
    name: str

    model_config = ConfigDict(from_attributes=True)


class PostListItem(BaseModel):
    id: str
    slug: str
    title: str
    excerpt: str
    coverImage: str
    category: str
    author: PostAuthorBasic
    date: str
    readTime: str
    featured: bool = False
    status: str = "published"

    model_config = ConfigDict(from_attributes=True)


class PostDetail(BaseModel):
    id: str
    slug: str
    title: str
    subtitle: Optional[str] = None
    excerpt: str
    content: List[str]
    coverImage: str
    category: str
    author: AuthorResponse
    date: str
    readTime: str
    tags: List[str]
    featured: bool = False
    status: str = "published"

    model_config = ConfigDict(from_attributes=True)


class PostAdminDetail(BaseModel):
    id: str
    slug: str
    title: str
    subtitle: Optional[str] = None
    excerpt: str
    content: str
    coverImage: str
    category: str
    categoryId: int
    author: AuthorResponse
    authorId: str
    date: str
    readTime: str
    tags: List[str]
    featured: bool = False
    status: str = "published"

    model_config = ConfigDict(from_attributes=True)


class PostListResponse(BaseModel):
    items: List[PostListItem]
    total: int
    limit: int
    offset: int


class PostCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    slug: Optional[str] = None
    subtitle: Optional[str] = None
    excerpt: str = Field(..., min_length=1)
    content: Union[List[str], str]
    cover_image: str
    category_id: int
    author_id: uuid.UUID
    tags: List[str] = []
    read_time: Optional[str] = None
    featured: bool = False
    status: str = "published"


class PostUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    subtitle: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[Union[List[str], str]] = None
    cover_image: Optional[str] = None
    category_id: Optional[int] = None
    author_id: Optional[uuid.UUID] = None
    tags: Optional[List[str]] = None
    read_time: Optional[str] = None
    featured: Optional[bool] = None
    status: Optional[str] = None
