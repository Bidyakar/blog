from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.tag import Tag
from app.models.admin_user import AdminUser
from app.schemas.tag import TagResponse, TagCreate
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/tags", tags=["Tags"])


@router.get("", response_model=List[TagResponse])
def list_tags(db: Session = Depends(get_db)):
    """Retrieve all tags."""
    tags = db.query(Tag).order_by(Tag.name.asc()).all()
    return tags


@router.post("", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
def create_tag(
    tag_in: TagCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Create a new tag (Admin only)."""
    existing = db.query(Tag).filter(Tag.name.ilike(tag_in.name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Tag already exists",
        )
    tag = Tag(name=tag_in.name, slug=tag_in.slug)
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return tag
