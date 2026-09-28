import re
import uuid
import math
from typing import List, Optional, Tuple
from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_

from app.models.post import Post
from app.models.category import Category
from app.models.tag import Tag
from app.models.author import Author
from app.schemas.post import (
    PostListItem,
    PostDetail,
    PostAdminDetail,
    PostCreate,
    PostUpdate,
    PostAuthorBasic,
)
from app.schemas.author import AuthorResponse


def format_editorial_date(dt: Optional[datetime]) -> str:
    """Format datetime into uppercase editorial date: 'OCT 14, 2026'."""
    if not dt:
        return "DISPATCH"
    return dt.strftime("%b %d, %Y").upper()


def calculate_read_time(text: str) -> str:
    """Calculate reading time from text: '5 MIN READ'."""
    words = len(text.split())
    minutes = max(1, math.ceil(words / 200))
    return f"{minutes} MIN READ"


def generate_slug(title: str) -> str:
    """Generate a URL-safe slug from a title."""
    s = title.lower().strip()
    s = re.sub(r"[^\w\s-]", "", s)
    s = re.sub(r"[\s_-]+", "-", s)
    return s.strip("-")


def serialize_post_list_item(post: Post) -> PostListItem:
    """Convert SQLAlchemy Post model to PostListItem schema."""
    return PostListItem(
        id=str(post.id),
        slug=post.slug,
        title=post.title,
        excerpt=post.excerpt,
        coverImage=post.cover_image,
        category=post.category.name if post.category else "GENERAL",
        author=PostAuthorBasic(name=post.author.name if post.author else "Sentinel"),
        date=format_editorial_date(post.published_at or post.created_at),
        readTime=post.read_time or calculate_read_time(post.content),
        featured=post.featured,
        status=post.status or "published",
    )


def serialize_post_detail(post: Post) -> PostDetail:
    """Convert SQLAlchemy Post model to PostDetail schema."""
    # Split content by double newlines into paragraph list for frontend
    paragraphs = [p.strip() for p in post.content.split("\n\n") if p.strip()]
    if not paragraphs:
        paragraphs = [post.content]

    return PostDetail(
        id=str(post.id),
        slug=post.slug,
        title=post.title,
        subtitle=post.subtitle,
        excerpt=post.excerpt,
        content=paragraphs,
        coverImage=post.cover_image,
        category=post.category.name if post.category else "GENERAL",
        author=AuthorResponse(
            name=post.author.name if post.author else "Sentinel",
            role=post.author.role if post.author else "Editorial",
            bio=post.author.bio if post.author else "",
            avatar=post.author.avatar_url if post.author else None,
        ),
        date=format_editorial_date(post.published_at or post.created_at),
        readTime=post.read_time or calculate_read_time(post.content),
        tags=[tag.name for tag in post.tags],
        featured=post.featured,
        status=post.status or "published",
    )


def serialize_post_admin_detail(post: Post) -> PostAdminDetail:
    """Convert SQLAlchemy Post model to PostAdminDetail schema for admin editing."""
    return PostAdminDetail(
        id=str(post.id),
        slug=post.slug,
        title=post.title,
        subtitle=post.subtitle,
        excerpt=post.excerpt,
        content=post.content,
        coverImage=post.cover_image,
        category=post.category.name if post.category else "GENERAL",
        categoryId=post.category_id or 0,
        author=AuthorResponse(
            name=post.author.name if post.author else "Sentinel",
            role=post.author.role if post.author else "Editorial",
            bio=post.author.bio if post.author else "",
            avatar=post.author.avatar_url if post.author else None,
        ),
        authorId=str(post.author_id) if post.author_id else "",
        date=format_editorial_date(post.published_at or post.created_at),
        readTime=post.read_time or calculate_read_time(post.content),
        tags=[tag.name for tag in post.tags],
        featured=post.featured,
        status=post.status or "published",
    )


def get_published_posts(
    db: Session,
    category: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    limit: int = 20,
    offset: int = 0,
) -> Tuple[List[PostListItem], int]:
    """Retrieve published posts with optional filtering, search, and pagination."""
    query = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
        .filter(Post.status == "published")
    )

    if category and category.upper() != "ALL":
        query = query.join(Post.category).filter(
            or_(
                Category.name.ilike(category),
                Category.slug.ilike(category),
            )
        )

    if search:
        search_pattern = f"%{search}%"
        query = query.outerjoin(Post.tags).filter(
            or_(
                Post.title.ilike(search_pattern),
                Post.excerpt.ilike(search_pattern),
                Tag.name.ilike(search_pattern),
            )
        ).distinct()

    if featured is not None:
        query = query.filter(Post.featured == featured)

    total = query.count()
    posts = (
        query.order_by(Post.published_at.desc(), Post.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = [serialize_post_list_item(p) for p in posts]
    return items, total


def get_admin_posts(
    db: Session,
    category: Optional[str] = None,
    search: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = 100,
    offset: int = 0,
) -> Tuple[List[PostListItem], int]:
    """Retrieve all posts for admin portal with optional filtering, search, and pagination."""
    query = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
    )

    if status and status.lower() != "all":
        query = query.filter(Post.status == status.lower())

    if category and category.upper() != "ALL":
        query = query.join(Post.category).filter(
            or_(
                Category.name.ilike(category),
                Category.slug.ilike(category),
            )
        )

    if search:
        search_pattern = f"%{search}%"
        query = query.outerjoin(Post.tags).filter(
            or_(
                Post.title.ilike(search_pattern),
                Post.excerpt.ilike(search_pattern),
                Tag.name.ilike(search_pattern),
            )
        ).distinct()

    total = query.count()
    posts = (
        query.order_by(Post.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = [serialize_post_list_item(p) for p in posts]
    return items, total


def get_post_by_slug(db: Session, slug: str) -> Optional[PostDetail]:
    """Retrieve single post detail by slug."""
    post = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
        .filter(Post.slug == slug, Post.status == "published")
        .first()
    )
    if not post:
        return None
    return serialize_post_detail(post)


def get_related_posts(db: Session, slug: str, limit: int = 2) -> List[PostListItem]:
    """Get related posts for a given slug."""
    current_post = db.query(Post).filter(Post.slug == slug).first()
    query = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author))
        .filter(Post.slug != slug, Post.status == "published")
    )

    if current_post and current_post.category_id:
        # Prefer posts from the same category
        same_cat = query.filter(Post.category_id == current_post.category_id).limit(limit).all()
        if len(same_cat) >= limit:
            return [serialize_post_list_item(p) for p in same_cat]

    # Otherwise fallback to recent posts
    posts = query.order_by(Post.published_at.desc()).limit(limit).all()
    return [serialize_post_list_item(p) for p in posts]


def create_post(db: Session, post_in: PostCreate) -> Post:
    """Create a new post in the database."""
    # Validate author exists
    author = db.query(Author).filter(Author.id == post_in.author_id).first()
    if not author:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Author with id '{post_in.author_id}' not found. Please provide an existing author ID.",
        )

    # Validate category exists
    category = db.query(Category).filter(Category.id == post_in.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Category with id '{post_in.category_id}' not found. Please provide an existing category ID.",
        )

    slug = post_in.slug or generate_slug(post_in.title)
    
    # Ensure unique slug
    base_slug = slug
    counter = 1
    while db.query(Post).filter(Post.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    content_str = "\n\n".join(post_in.content) if isinstance(post_in.content, list) else post_in.content
    read_time = post_in.read_time or calculate_read_time(content_str)

    post = Post(
        title=post_in.title,
        slug=slug,
        subtitle=post_in.subtitle,
        excerpt=post_in.excerpt,
        content=content_str,
        cover_image=post_in.cover_image,
        category_id=category.id,
        author_id=author.id,
        read_time=read_time,
        featured=post_in.featured,
        status=post_in.status,
        published_at=datetime.now(timezone.utc) if post_in.status == "published" else None,
    )

    # Attach tags
    for tag_name in post_in.tags:
        clean_name = tag_name.strip()
        if not clean_name:
            continue
        tag = db.query(Tag).filter(Tag.name.ilike(clean_name)).first()
        if not tag:
            tag = Tag(name=clean_name, slug=generate_slug(clean_name))
            db.add(tag)
            db.flush()
        post.tags.append(tag)

    db.add(post)
    db.commit()

    reloaded_post = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
        .filter(Post.id == post.id)
        .first()
    )
    return reloaded_post or post


def update_post(db: Session, post_id: uuid.UUID, post_in: PostUpdate) -> Optional[Post]:
    """Update an existing post."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        return None

    update_data = post_in.model_dump(exclude_unset=True)

    if "author_id" in update_data and update_data["author_id"] is not None:
        author = db.query(Author).filter(Author.id == update_data["author_id"]).first()
        if not author:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Author with id '{update_data['author_id']}' not found. Please provide an existing author ID.",
            )

    if "category_id" in update_data and update_data["category_id"] is not None:
        category = db.query(Category).filter(Category.id == update_data["category_id"]).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Category with id '{update_data['category_id']}' not found. Please provide an existing category ID.",
            )

    if "tags" in update_data and update_data["tags"] is not None:
        tag_names = update_data.pop("tags")
        post.tags.clear()
        for tag_name in tag_names:
            clean_name = tag_name.strip()
            if not clean_name:
                continue
            tag = db.query(Tag).filter(Tag.name.ilike(clean_name)).first()
            if not tag:
                tag = Tag(name=clean_name, slug=generate_slug(clean_name))
                db.add(tag)
                db.flush()
            post.tags.append(tag)

    if "content" in update_data and update_data["content"] is not None:
        content_val = update_data["content"]
        content_str = "\n\n".join(content_val) if isinstance(content_val, list) else content_val
        post.content = content_str
        if not update_data.get("read_time"):
            post.read_time = calculate_read_time(content_str)
        del update_data["content"]

    for field, val in update_data.items():
        setattr(post, field, val)

    db.commit()

    reloaded_post = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
        .filter(Post.id == post.id)
        .first()
    )
    return reloaded_post or post


def delete_post(db: Session, post_id: uuid.UUID) -> bool:
    """Delete a post by ID."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        return False
    db.delete(post)
    db.commit()
    return True


def get_post_by_id(db: Session, post_id: uuid.UUID) -> Optional[PostAdminDetail]:
    """Retrieve complete post details by ID for admin editing."""
    post = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
        .filter(Post.id == post_id)
        .first()
    )
    if not post:
        return None
    return serialize_post_admin_detail(post)


def toggle_post_status(db: Session, post_id: uuid.UUID) -> Optional[Post]:
    """Toggle post status between draft and published."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        return None

    if post.status == "published":
        post.status = "draft"
    else:
        post.status = "published"
        if not post.published_at:
            post.published_at = datetime.now(timezone.utc)

    db.commit()
    reloaded_post = (
        db.query(Post)
        .options(joinedload(Post.category), joinedload(Post.author), joinedload(Post.tags))
        .filter(Post.id == post.id)
        .first()
    )
    return reloaded_post or post
