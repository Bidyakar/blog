from sqlalchemy.orm import Session
from app.models.newsletter import NewsletterSubscriber


def subscribe_email(db: Session, email: str) -> bool:
    """Subscribe an email address to the newsletter. Idempotent."""
    clean_email = email.lower().strip()
    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == clean_email).first()
    
    if existing:
        if not existing.is_active:
            existing.is_active = True
            db.commit()
        return True

    subscriber = NewsletterSubscriber(email=clean_email)
    db.add(subscriber)
    db.commit()
    return True
