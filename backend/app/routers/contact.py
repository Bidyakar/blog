from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.contact import ContactMessage
from app.models.admin_user import AdminUser
from app.schemas.contact import (
    ContactCreateRequest,
    ContactCreateResponse,
    ContactMessageResponse,
)
from app.services.contact_service import record_contact_message
from app.routers.auth import get_current_admin

router = APIRouter(prefix="/contact", tags=["Contact"])


@router.post("", response_model=ContactCreateResponse, status_code=status.HTTP_201_CREATED)
def submit_contact_inquiry(
    payload: ContactCreateRequest,
    db: Session = Depends(get_db),
):
    """Submit editorial correspondence or general inquiries."""
    record_contact_message(db, payload)
    return ContactCreateResponse(
        message="Correspondence received. Our editorial desk will review within 48 hours."
    )


@router.get("", response_model=List[ContactMessageResponse])
def list_contact_inquiries(
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    """Retrieve all received contact inquiries (Admin only)."""
    messages = db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()
    return messages
