import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.author import Author
from app.models.post import Post
from app.models.admin_user import AdminUser
from app.schemas.author import AuthorDetailResponse, AuthorCreate, AuthorUpdate
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/authors", tags=["Authors"])


@router.get("", response_model=List[AuthorDetailResponse])
def list_authors(db: Session = Depends(get_db)):
    """Retrieve all publication authors/contributors with their post count."""
    results = (
        db.query(Author, func.count(Post.id).label("post_count"))
        .outerjoin(Post, Post.author_id == Author.id)
        .group_by(Author.id)
        .order_by(Author.name.asc())
        .all()
    )

    authors_list = []
    for author, count in results:
        authors_list.append(
            AuthorDetailResponse(
                id=author.id,
                name=author.name,
                role=author.role,
                bio=author.bio,
                avatar=author.avatar_url,
                postCount=count,
            )
        )
    return authors_list


@router.post("", response_model=AuthorDetailResponse, status_code=status.HTTP_201_CREATED)
def create_author(
    author_in: AuthorCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Register a new author / contributor (Admin only)."""
    author = Author(
        name=author_in.name.strip(),
        role=author_in.role.strip(),
        bio=author_in.bio.strip(),
        avatar_url=author_in.avatar.strip() if author_in.avatar else None,
    )
    db.add(author)
    db.commit()
    db.refresh(author)
    return AuthorDetailResponse(
        id=author.id,
        name=author.name,
        role=author.role,
        bio=author.bio,
        avatar=author.avatar_url,
        postCount=0,
    )


@router.patch("/{id}", response_model=AuthorDetailResponse)
def update_author(
    id: uuid.UUID,
    author_in: AuthorUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Update author / contributor profile (Admin only)."""
    author = db.query(Author).filter(Author.id == id).first()
    if not author:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Author not found",
        )

    if author_in.name is not None:
        author.name = author_in.name.strip()
    if author_in.role is not None:
        author.role = author_in.role.strip()
    if author_in.bio is not None:
        author.bio = author_in.bio.strip()
    if author_in.avatar is not None:
        author.avatar_url = author_in.avatar.strip() or None

    db.commit()
    db.refresh(author)

    count = db.query(Post).filter(Post.author_id == author.id).count()
    return AuthorDetailResponse(
        id=author.id,
        name=author.name,
        role=author.role,
        bio=author.bio,
        avatar=author.avatar_url,
        postCount=count,
    )


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_author(
    id: uuid.UUID,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Delete an author if they have no registered dispatches (Admin only)."""
    author = db.query(Author).filter(Author.id == id).first()
    if not author:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Author not found",
        )

    post_count = db.query(Post).filter(Post.author_id == id).count()
    if post_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete author '{author.name}' because they have {post_count} assigned dispatch(es). Reassign or remove these dispatches first.",
        )

    db.delete(author)
    db.commit()
    return None
