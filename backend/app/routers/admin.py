from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.post import Post
from app.models.category import Category
from app.models.tag import Tag
from app.models.author import Author
from app.models.newsletter import NewsletterSubscriber
from app.models.contact import ContactMessage
from app.models.admin_user import AdminUser
from app.schemas.admin import AdminStatsResponse
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=AdminStatsResponse)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Retrieve high-level editorial metrics for dashboard."""
    posts_total = db.query(func.count(Post.id)).scalar() or 0
    posts_published = db.query(func.count(Post.id)).filter(Post.status == "published").scalar() or 0
    posts_draft = db.query(func.count(Post.id)).filter(Post.status == "draft").scalar() or 0
    categories_count = db.query(func.count(Category.id)).scalar() or 0
    tags_count = db.query(func.count(Tag.id)).scalar() or 0
    authors_count = db.query(func.count(Author.id)).scalar() or 0
    subscribers_count = db.query(func.count(NewsletterSubscriber.id)).scalar() or 0
    messages_count = db.query(func.count(ContactMessage.id)).scalar() or 0

    return AdminStatsResponse(
        posts_total=posts_total,
        posts_published=posts_published,
        posts_draft=posts_draft,
        categories_count=categories_count,
        tags_count=tags_count,
        authors_count=authors_count,
        subscribers_count=subscribers_count,
        messages_count=messages_count,
    )
