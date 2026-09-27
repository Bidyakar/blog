import uuid
from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr


class NewsletterSubscribeRequest(BaseModel):
    email: EmailStr


class NewsletterSubscribeResponse(BaseModel):
    message: str
    email: str


class NewsletterSubscriberResponse(BaseModel):
    id: uuid.UUID
    email: str
    is_active: bool
    subscribed_at: datetime

    model_config = ConfigDict(from_attributes=True)

