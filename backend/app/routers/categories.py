from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.category import Category
from app.models.post import Post
from app.models.admin_user import AdminUser
from app.schemas.category import CategoryResponse, CategoryCreate, CategoryUpdate
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=List[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    """Retrieve all categories along with count of posts."""
    results = (
        db.query(Category, func.count(Post.id).label("post_count"))
        .outerjoin(Post, Post.category_id == Category.id)
        .group_by(Category.id)
        .order_by(Category.id.asc())
        .all()
    )

    response_list = []
    for cat, count in results:
        response_list.append(
            CategoryResponse(
                id=cat.id,
                name=cat.name,
                slug=cat.slug,
                postCount=count,
            )
        )
    return response_list


@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    cat_in: CategoryCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Create a new category (Admin only)."""
    existing = db.query(Category).filter(Category.name.ilike(cat_in.name.strip())).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category already exists",
        )
    cat = Category(name=cat_in.name.strip().upper(), slug=cat_in.slug.strip().lower())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoryResponse(id=cat.id, name=cat.name, slug=cat.slug, postCount=0)


@router.patch("/{id}", response_model=CategoryResponse)
def update_category(
    id: int,
    cat_in: CategoryUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Update a category name or slug (Admin only)."""
    cat = db.query(Category).filter(Category.id == id).first()
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    if cat_in.name is not None:
        cat.name = cat_in.name.strip().upper()
    if cat_in.slug is not None:
        cat.slug = cat_in.slug.strip().lower()

    db.commit()
    db.refresh(cat)

    post_count = db.query(Post).filter(Post.category_id == cat.id).count()
    return CategoryResponse(id=cat.id, name=cat.name, slug=cat.slug, postCount=post_count)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Delete a category if no dispatches are assigned to it (Admin only)."""
    cat = db.query(Category).filter(Category.id == id).first()
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    post_count = db.query(Post).filter(Post.category_id == id).count()
    if post_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete category '{cat.name}' because {post_count} dispatch(es) belong to it. Reassign those dispatches first.",
        )

    db.delete(cat)
    db.commit()
    return None
