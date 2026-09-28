import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.newsletter import NewsletterSubscriber
from app.models.admin_user import AdminUser
from app.schemas.newsletter import (
    NewsletterSubscribeRequest,
    NewsletterSubscribeResponse,
    NewsletterSubscriberResponse,
)
from app.services.newsletter_service import subscribe_email
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/newsletter", tags=["Newsletter"])


@router.post("", response_model=NewsletterSubscribeResponse, status_code=status.HTTP_201_CREATED)
@router.post("/subscribe", response_model=NewsletterSubscribeResponse, status_code=status.HTTP_201_CREATED)
def subscribe_to_newsletter(
    payload: NewsletterSubscribeRequest,
    db: Session = Depends(get_db),
):
    """Register an email address for weekly dispatches."""
    subscribe_email(db, payload.email)
    return NewsletterSubscribeResponse(
        message="Subscription confirmed. You have been registered for the Sunday dispatch.",
        email=payload.email,
    )


@router.get("", response_model=List[NewsletterSubscriberResponse])
@router.get("/subscribers", response_model=List[NewsletterSubscriberResponse])
def list_subscribers(
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Retrieve all newsletter subscribers (Admin only)."""
    subscribers = db.query(NewsletterSubscriber).order_by(NewsletterSubscriber.subscribed_at.desc()).all()
    return subscribers


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_subscriber(
    id: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Remove a newsletter subscriber by ID or Email (Admin only)."""
    import uuid
    sub = None
    try:
        sub_uuid = uuid.UUID(id)
        sub = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.id == sub_uuid).first()
    except (ValueError, TypeError):
        sub = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == id).first()

    if not sub:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscriber not found",
        )

    db.delete(sub)
    db.commit()
    return None
