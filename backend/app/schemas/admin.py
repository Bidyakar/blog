from pydantic import BaseModel


class AdminStatsResponse(BaseModel):
    posts_total: int
    posts_published: int
    posts_draft: int
    categories_count: int
    tags_count: int
    authors_count: int
    subscribers_count: int
    messages_count: int
