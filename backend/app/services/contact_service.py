from sqlalchemy.orm import Session
from app.models.contact import ContactMessage
from app.schemas.contact import ContactCreateRequest


def record_contact_message(db: Session, contact_in: ContactCreateRequest) -> ContactMessage:
    """Save an incoming contact message."""
    message = ContactMessage(
        name=contact_in.name.strip(),
        email=contact_in.email.lower().strip(),
        subject=contact_in.subject.strip() if contact_in.subject else None,
        message=contact_in.message.strip(),
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    return message
