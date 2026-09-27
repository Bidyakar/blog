from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.author import Author
from app.schemas.author import AuthorDetailResponse

router = APIRouter(prefix="/authors", tags=["Authors"])


@router.get("", response_model=List[AuthorDetailResponse])
def list_authors(db: Session = Depends(get_db)):
    """Retrieve all publication authors/contributors."""
    authors = db.query(Author).order_by(Author.name.asc()).all()
    return authors
