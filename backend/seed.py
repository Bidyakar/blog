"""
Database seeder script.
Populates PostgreSQL with initial admin user, categories, tags, authors, and the 4 mock blog posts
originally present in the Next.js frontend (src/data/posts.ts).
"""

from datetime import datetime, timezone
from typing import Any
from app.database.session import SessionLocal, engine
from app.database.base import Base
from app.core.config import settings
from app.core.security import hash_password
from app.models.admin_user import AdminUser
from app.models.author import Author
from app.models.category import Category
from app.models.tag import Tag
from app.models.post import Post


MOCK_AUTHORS = [
    {
        "name": "Bruce Vance",
        "role": "Editor-in-Chief",
        "bio": "Writer and urban philosopher exploring vigilance, ethics, and heroic architecture.",
        "avatar_url": None,
    },
    {
        "name": "Elena Rostova",
        "role": "Contributing Essayist",
        "bio": "Specialist in moral psychology and classical literature.",
        "avatar_url": None,
    },
    {
        "name": "Marcus Aurel",
        "role": "Senior Fellow",
        "bio": "Author on civic integrity and institutional dynamics.",
        "avatar_url": None,
    },
]

MOCK_CATEGORIES = [
    {"name": "PHILOSOPHY", "slug": "philosophy"},
    {"name": "ETHICS & WILL", "slug": "ethics-and-will"},
    {"name": "CULTURAL CRITIQUE", "slug": "cultural-critique"},
    {"name": "SOCIETY", "slug": "society"},
]

MOCK_POSTS: list[dict[str, Any]] = [
    {
        "slug": "the-architecture-of-solitude",
        "title": "The Architecture of Solitude: Why Modern Guardians Stand Apart",
        "subtitle": "On high precipices, rain-swept battlements, and the deliberate detachment required to preserve perspective.",
        "excerpt": "True vigilance cannot be conducted from the warmth of the crowd. It requires standing on the architectural periphery, where winds are colder but sightlines remain uncompromised.",
        "content": [
            "To stand atop an ancient stone parapet while the metropolis murmurs below in a haze of amber neon and exhaust is not an act of arrogance; it is an act of calibrated detachment. Every age produces figures who dwell in the seams of the social fabric—not out of contempt for civilization, but because the structure itself cannot be assessed from within its crowded hallways.",
            "In classical architecture, the keystone bears the convergent weight of two soaring arcs. It is solitary by engineering necessity. Similarly, moral vigilance demands a deliberate refusal of consensus comfort. When everyone agrees on the path of least resistance, someone must remain awake at the perimeter.",
            "We often romanticize the armor and the crest, mistaking the apparatus of duty for its essence. But the true weight is silence: the long hours between alerts, the introspection in cold spires, and the quiet decision to accept responsibility without the expectation of applause.",
            "In modern times, we are inundated with constant noise and perpetual reaction. To cultivate heroic resolve today is not about brute strength, but about quiet discernment. It is the ability to gaze into the storm, understand its currents, and remain steadfastly anchored to principles that outlast the prevailing mood of the hour.",
        ],
        "cover_image": "/images/article-solitude.jpg",
        "category_name": "PHILOSOPHY",
        "author_name": "Bruce Vance",
        "published_at": datetime(2026, 10, 14, 10, 0, tzinfo=timezone.utc),
        "read_time": "5 MIN READ",
        "tags": ["Philosophy", "Vigilance", "Architecture", "Essays"],
        "featured": True,
    },
    {
        "slug": "crucibles-and-catalysts",
        "title": "Crucibles & Catalysts: How Trials Forge Moral Conviction",
        "subtitle": "A fracture is not an ending; it is the opening through which an unyielding interior light is revealed.",
        "excerpt": "Character is not theorized in tranquility; it is forged under intense tectonic pressure. When circumstances shatter previous illusions, what remains is authentic purpose.",
        "content": [
            "Geologists know that obsidian is born in violent subterranean upheaval—molten silica quenched rapidly by stone and water. Its fractured edges are among the sharpest in nature, capable of cleaving cellular structures cleanly. Human conviction shares this metallurgic truth.",
            "No philosophy is genuinely tested when fortune smiles. The measure of an individual's ethical architecture only becomes visible when load-bearing columns are shaken. In that crucible, performative platitudes evaporate. Only raw intent survives.",
            "Consider the heroic journey not as a conquest of external adversaries, but as an internal refinement. Every setback reveals a stress line. You do not weld it shut with denial; you temper it with discipline, turning the scar tissue into reinforcement.",
            "When we confront collective uncertainty, the greatest contribution one can offer is an unbroken interior compass. Not loud declarations, but measured poise that assures those nearby that the foundation will hold.",
        ],
        "cover_image": "/images/article-crucible.jpg",
        "category_name": "ETHICS & WILL",
        "author_name": "Elena Rostova",
        "published_at": datetime(2026, 10, 2, 9, 30, tzinfo=timezone.utc),
        "read_time": "7 MIN READ",
        "tags": ["Ethics", "Resilience", "Psychology"],
        "featured": True,
    },
    {
        "slug": "shadow-and-citadel",
        "title": "Shadow and Citadel: Preserving Ideals in Complex Realities",
        "subtitle": "How to navigate moral ambiguity without conceding ground to cynicism.",
        "excerpt": "The citadel was built to withstand siege, but the most pernicious decay always begins within complacency. Navigating the twilight between idealism and pragmatism.",
        "content": [
            "Every grand citadel begins as an ideal etched upon parchment: clean lines, symmetrical bastions, and promises of perpetual shelter. Yet history teaches that walls do not merely keep dangers out; they shape the psychology of those residing inside.",
            "When an individual commits to defending an ideal, they immediately collide with messy reality. Compromises tempt from every corner. The cynic declares that principles are luxuries for peacetime, while the dogmatist shatters against the first unexpected obstacle.",
            "The true guardian operates in the nuanced space between both extremes. They recognize the shadow without becoming consumed by it. They wield pragmatism as a tool to protect the sacred, not as an excuse to abandon it.",
            "As we navigate modern institutional decay, the task is clear: build communities of accountability, maintain personal rigorous standards, and keep the fire burning on the tower even when fog conceals the stars.",
        ],
        "cover_image": "/images/superhero-hero.jpg",
        "category_name": "CULTURAL CRITIQUE",
        "author_name": "Marcus Aurel",
        "published_at": datetime(2026, 9, 28, 14, 15, tzinfo=timezone.utc),
        "read_time": "6 MIN READ",
        "tags": ["Culture", "Leadership", "Citadel", "Essays"],
        "featured": True,
    },
    {
        "slug": "the-night-watchman-dilemma",
        "title": "The Modern Watchman: Deconstructing Heroism in Post-Industrial Society",
        "subtitle": "When traditional valor meets algorithm-driven existence.",
        "excerpt": "In an automated era of passive consumption, what does it mean to take personal responsibility for the collective well-being?",
        "content": [
            "In ancient city-states, the watchman on the gate had a singular, transparent duty: scan the horizon, identify encroaching peril, and sound the trumpet. His post was tangible, his accountability immediate.",
            "In post-industrial society, threats rarely arrive in marching battalions. They arrive as slow cultural entropy, institutional sclerosis, and apathy. Against such diffuse foes, the traditional archetype of the warrior is insufficient.",
            "Today's watchman must be an intellectual sentinel: discerning truth from spectacle, rejecting expedient falsehoods, and cultivating islands of excellence within broader confusion.",
            "It is demanding work that wins few digital accolades. Yet without those who willingly take the midnight shift, no society can long preserve its freedoms.",
        ],
        "cover_image": "/images/article-solitude.jpg",
        "category_name": "SOCIETY",
        "author_name": "Bruce Vance",
        "published_at": datetime(2026, 9, 15, 8, 45, tzinfo=timezone.utc),
        "read_time": "4 MIN READ",
        "tags": ["Society", "Modernity", "Duty"],
        "featured": False,
    },
]


def seed_database():
    """Execute idempotent database seed."""
    print("[SEED] Initializing database schema...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # 1. Admin User
        admin_email = settings.INITIAL_ADMIN_EMAIL.lower()
        admin = db.query(AdminUser).filter(AdminUser.email == admin_email).first()
        if not admin:
            admin = AdminUser(
                email=admin_email,
                hashed_password=hash_password(settings.INITIAL_ADMIN_PASSWORD),
                full_name=settings.INITIAL_ADMIN_FULL_NAME,
                is_active=True,
            )
            db.add(admin)
            print(f"  -> Created initial admin: {admin_email}")
        else:
            admin.hashed_password = hash_password(settings.INITIAL_ADMIN_PASSWORD)
            admin.full_name = settings.INITIAL_ADMIN_FULL_NAME
            admin.is_active = True
            print(f"  -> Updated initial admin credentials: {admin_email}")

        # 2. Authors
        author_map = {}
        for author_data in MOCK_AUTHORS:
            author = db.query(Author).filter(Author.name == author_data["name"]).first()
            if not author:
                author = Author(**author_data)
                db.add(author)
                db.flush()
                print(f"  -> Created author: {author.name}")
            author_map[author.name] = author

        # 3. Categories
        category_map = {}
        for cat_data in MOCK_CATEGORIES:
            cat = db.query(Category).filter(Category.name == cat_data["name"]).first()
            if not cat:
                cat = Category(**cat_data)
                db.add(cat)
                db.flush()
                print(f"  -> Created category: {cat.name}")
            category_map[cat.name] = cat

        # 4. Posts
        for post_data in MOCK_POSTS:
            slug = post_data["slug"]
            existing_post = db.query(Post).filter(Post.slug == slug).first()
            if not existing_post:
                author = author_map[str(post_data["author_name"])]
                category = category_map[str(post_data["category_name"])]
                content_text = "\n\n".join(post_data["content"])

                post = Post(
                    slug=slug,
                    title=post_data["title"],
                    subtitle=post_data["subtitle"],
                    excerpt=post_data["excerpt"],
                    content=content_text,
                    cover_image=post_data["cover_image"],
                    read_time=post_data["read_time"],
                    featured=post_data["featured"],
                    status="published",
                    published_at=post_data["published_at"],
                    author_id=author.id,
                    category_id=category.id,
                )

                db.add(post)

                # Tags
                for tag_name in post_data["tags"]:
                    tag = db.query(Tag).filter(Tag.name == tag_name).first()
                    if not tag:
                        tag = Tag(name=tag_name, slug=tag_name.lower().replace(" ", "-"))
                        db.add(tag)
                        db.flush()
                    post.tags.append(tag)

                print(f"  -> Created post: {post.title[:40]}...")

        db.commit()
        print("[SUCCESS] Database seeding successfully completed!")
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Seeding error: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
