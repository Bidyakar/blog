from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.category import Category
from app.models.post import Post
from app.models.admin_user import AdminUser
from app.schemas.category import CategoryResponse, CategoryCreate
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=List[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    """Retrieve all categories along with count of published posts."""
    results = (
        db.query(Category, func.count(Post.id).label("post_count"))
        .outerjoin(Post, (Post.category_id == Category.id) & (Post.status == "published"))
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
    existing = db.query(Category).filter(Category.name.ilike(cat_in.name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category already exists",
        )
    cat = Category(name=cat_in.name, slug=cat_in.slug)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoryResponse(id=cat.id, name=cat.name, slug=cat.slug, postCount=0)
