import uuid
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.admin_user import AdminUser
from app.schemas.post import (
    PostListResponse,
    PostListItem,
    PostDetail,
    PostAdminDetail,
    PostCreate,
    PostUpdate,
)
from app.services import post_service
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/posts", tags=["Posts"])


@router.get("", response_model=PostListResponse)
def list_posts(
    category: Optional[str] = Query(None, description="Category name or slug filter"),
    search: Optional[str] = Query(None, description="Text search filter"),
    featured: Optional[bool] = Query(None, description="Filter only featured posts"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    """Retrieve published posts for catalogue, category lists, or home featured."""
    items, total = post_service.get_published_posts(
        db=db,
        category=category,
        search=search,
        featured=featured,
        limit=limit,
        offset=offset,
    )
    return PostListResponse(items=items, total=total, limit=limit, offset=offset)


@router.get("/admin", response_model=PostListResponse)
def list_admin_posts(
    category: Optional[str] = Query(None, description="Category filter"),
    search: Optional[str] = Query(None, description="Text search filter"),
    status: Optional[str] = Query(None, description="Status filter: all, published, draft"),
    limit: int = Query(100, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Retrieve all posts for admin portal (published and draft)."""
    items, total = post_service.get_admin_posts(
        db=db,
        category=category,
        search=search,
        status=status,
        limit=limit,
        offset=offset,
    )
    return PostListResponse(items=items, total=total, limit=limit, offset=offset)


@router.get("/admin/{id}", response_model=PostAdminDetail)
def get_admin_post(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Retrieve complete post by ID for admin editing."""
    post = post_service.get_post_by_id(db, id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found",
        )
    return post


@router.get("/{slug}", response_model=PostDetail)
def get_post(
    slug: str,
    db: Session = Depends(get_db),
):
    """Retrieve a single published post by slug."""
    post = post_service.get_post_by_slug(db, slug)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dispatch '{slug}' not found",
        )
    return post


@router.get("/{slug}/related", response_model=List[PostListItem])
def get_related(
    slug: str,
    limit: int = Query(2, ge=1, le=6),
    db: Session = Depends(get_db),
):
    """Retrieve related posts for an article page footer."""
    return post_service.get_related_posts(db, slug=slug, limit=limit)


# -------------------------------------------------------------
# Admin Content Management Endpoints
# -------------------------------------------------------------

@router.post("", response_model=PostDetail, status_code=status.HTTP_201_CREATED)
def create_new_post(
    post_in: PostCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Create a new post (Admin only)."""
    post = post_service.create_post(db, post_in)
    return post_service.serialize_post_detail(post)


@router.patch("/{id}", response_model=PostDetail)
@router.put("/{id}", response_model=PostDetail)
def update_existing_post(
    id: uuid.UUID,
    post_in: PostUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Update an existing post (Admin only)."""
    post = post_service.update_post(db, id, post_in)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found",
        )
    return post_service.serialize_post_detail(post)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_post(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Delete a post by ID (Admin only)."""
    deleted = post_service.delete_post(db, id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found",
        )
    return None


@router.patch("/{id}/status", response_model=PostDetail)
def toggle_status(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Toggle post between published and draft (Admin only)."""
    post = post_service.toggle_post_status(db, id)
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found",
        )
    return post_service.serialize_post_detail(post)
