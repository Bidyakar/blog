#!/usr/bin/env python
"""
SQLite to PostgreSQL Database Migration Script for BB Blogs.

This utility:
1. Connects to the source SQLite database (`bbblogs.db`).
2. Connects to the destination PostgreSQL database.
3. Automatically creates target tables and schemas using SQLAlchemy models.
4. Transfers all data preserving relationships, UUIDs, and foreign keys:
   - Admin Users
   - Authors
   - Categories
   - Tags
   - Posts
   - Post-Tag relationships
   - Newsletter Subscribers
   - Contact Correspondence
5. Resets PostgreSQL primary key sequences (e.g. categories_id_seq, tags_id_seq)
   so subsequent inserts work seamlessly without ID collisions.
6. Audits and reports transferred row counts for validation.

Usage:
  python migrate_sqlite_to_postgres.py
  python migrate_sqlite_to_postgres.py --sqlite-path ./bbblogs.db --pg-url postgresql+psycopg2://postgres:postgres_password@localhost:5432/bbblogs_db
  python migrate_sqlite_to_postgres.py --clean
"""

import sys
import os
import argparse
from typing import Dict, Any

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.database.base import Base
from app.models.admin_user import AdminUser
from app.models.author import Author
from app.models.category import Category
from app.models.tag import Tag
from app.models.post import Post, post_tags
from app.models.newsletter import NewsletterSubscriber
from app.models.contact import ContactMessage


def get_pg_url(custom_url: str | None = None) -> str:
    if custom_url:
        if custom_url.startswith("postgres://"):
            return custom_url.replace("postgres://", "postgresql+psycopg2://", 1)
        return custom_url
    return (
        f"postgresql+psycopg2://{settings.POSTGRES_USER}:{settings.POSTGRES_PASSWORD}@"
        f"{settings.POSTGRES_SERVER}:{settings.POSTGRES_PORT}/{settings.POSTGRES_DB}"
    )


def run_migration(sqlite_path: str, pg_url: str, clean: bool = False):
    print("=" * 70)
    print("BB BLOGS: SQLITE TO POSTGRESQL DATA MIGRATION")
    print("=" * 70)

    # 1. Connect to SQLite
    sqlite_full_path = os.path.abspath(sqlite_path)
    if not os.path.exists(sqlite_full_path):
        print(f"[ERROR] Source SQLite database not found at: {sqlite_full_path}")
        sys.exit(1)

    print(f"[*] Source SQLite: {sqlite_full_path}")
    sqlite_engine = create_engine(f"sqlite:///{sqlite_full_path}", connect_args={"check_same_thread": False})
    SqliteSession = sessionmaker(bind=sqlite_engine)
    sqlite_db = SqliteSession()

    # 2. Connect to PostgreSQL
    # Mask password for display
    display_url = pg_url
    if ":" in display_url and "@" in display_url:
        parts = display_url.split("@")
        cred_parts = parts[0].split(":")
        if len(cred_parts) >= 3:
            display_url = f"{cred_parts[0]}:{cred_parts[1]}:******@{parts[1]}"

    print(f"[*] Target PostgreSQL: {display_url}")
    try:
        pg_engine = create_engine(pg_url, pool_pre_ping=True)
        with pg_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("[+] PostgreSQL connection verified successfully.")
    except Exception as e:
        print(f"[ERROR] Could not connect to PostgreSQL database: {e}")
        print("\nPlease check that:")
        print("  1. PostgreSQL server is running.")
        print(f"  2. Database '{settings.POSTGRES_DB}' exists. (Create it with: createdb -U postgres {settings.POSTGRES_DB})")
        print("  3. Credentials in .env or arguments are correct.")
        sys.exit(1)

    PgSession = sessionmaker(bind=pg_engine)
    pg_db = PgSession()

    print("[*] Synchronizing database tables schema in PostgreSQL...")
    Base.metadata.create_all(bind=pg_engine)
    print("[+] Database tables and schema verified in PostgreSQL.")

    if clean:
        print("[*] Cleaning existing target data (--clean was specified)...")
        with pg_engine.begin() as conn:
            conn.execute(text("TRUNCATE TABLE post_tags CASCADE;"))
            conn.execute(text("TRUNCATE TABLE posts CASCADE;"))
            conn.execute(text("TRUNCATE TABLE tags CASCADE;"))
            conn.execute(text("TRUNCATE TABLE categories CASCADE;"))
            conn.execute(text("TRUNCATE TABLE authors CASCADE;"))
            conn.execute(text("TRUNCATE TABLE admin_users CASCADE;"))
            conn.execute(text("TRUNCATE TABLE newsletter_subscribers CASCADE;"))
            conn.execute(text("TRUNCATE TABLE contact_messages CASCADE;"))
        print("[+] Target tables truncated.")

    counts: Dict[str, int] = {}

    try:
        print("\n--- Migrating Admin Users ---")
        sqlite_admins = sqlite_db.query(AdminUser).all()
        admin_count = 0
        for admin in sqlite_admins:
            existing = pg_db.query(AdminUser).filter(AdminUser.id == admin.id).first()
            if not existing:
                new_admin = AdminUser(
                    id=admin.id,
                    email=admin.email,
                    hashed_password=admin.hashed_password,
                    full_name=admin.full_name,
                    is_active=admin.is_active,
                    created_at=admin.created_at,
                )
                pg_db.add(new_admin)
                admin_count += 1
        pg_db.commit()
        counts["admin_users"] = admin_count
        print(f"[+] Admin Users migrated: {admin_count}/{len(sqlite_admins)}")

        print("\n--- Migrating Authors ---")
        sqlite_authors = sqlite_db.query(Author).all()
        author_count = 0
        for author in sqlite_authors:
            existing = pg_db.query(Author).filter(Author.id == author.id).first()
            if not existing:
                new_author = Author(
                    id=author.id,
                    name=author.name,
                    role=author.role,
                    bio=author.bio,
                    avatar_url=author.avatar_url,
                    created_at=author.created_at,
                )
                pg_db.add(new_author)
                author_count += 1
        pg_db.commit()
        counts["authors"] = author_count
        print(f"[+] Authors migrated: {author_count}/{len(sqlite_authors)}")

        print("\n--- Migrating Categories ---")
        sqlite_cats = sqlite_db.query(Category).all()
        cat_count = 0
        for cat in sqlite_cats:
            existing = pg_db.query(Category).filter(Category.id == cat.id).first()
            if not existing:
                new_cat = Category(
                    id=cat.id,
                    name=cat.name,
                    slug=cat.slug,
                )
                pg_db.add(new_cat)
                cat_count += 1
        pg_db.commit()
        counts["categories"] = cat_count
        print(f"[+] Categories migrated: {cat_count}/{len(sqlite_cats)}")

        print("\n--- Migrating Tags ---")
        sqlite_tags = sqlite_db.query(Tag).all()
        tag_count = 0
        for tag in sqlite_tags:
            existing = pg_db.query(Tag).filter(Tag.id == tag.id).first()
            if not existing:
                new_tag = Tag(
                    id=tag.id,
                    name=tag.name,
                    slug=tag.slug,
                )
                pg_db.add(new_tag)
                tag_count += 1
        pg_db.commit()
        counts["tags"] = tag_count
        print(f"[+] Tags migrated: {tag_count}/{len(sqlite_tags)}")

        print("\n--- Migrating Posts ---")
        sqlite_posts = sqlite_db.query(Post).all()
        post_count = 0
        valid_post_ids = set()
        for p in sqlite_posts:
            author = pg_db.query(Author).filter(Author.id == p.author_id).first()
            if not author:
                print(f"[WARNING] Skipping post '{p.title}' (ID: {p.id}): author_id '{p.author_id}' does not exist in target authors.")
                continue

            cat = pg_db.query(Category).filter(Category.id == p.category_id).first()
            if not cat:
                print(f"[WARNING] Skipping post '{p.title}' (ID: {p.id}): category_id '{p.category_id}' does not exist in target categories.")
                continue

            valid_post_ids.add(p.id)
            existing = pg_db.query(Post).filter(Post.id == p.id).first()
            if not existing:
                new_post = Post(
                    id=p.id,
                    title=p.title,
                    slug=p.slug,
                    subtitle=p.subtitle,
                    excerpt=p.excerpt,
                    content=p.content,
                    cover_image=p.cover_image,
                    category_id=p.category_id,
                    author_id=p.author_id,
                    read_time=p.read_time,
                    featured=p.featured,
                    status=p.status,
                    published_at=p.published_at,
                    created_at=p.created_at,
                    updated_at=p.updated_at,
                )
                pg_db.add(new_post)
                post_count += 1
            else:
                post_count += 1
        pg_db.commit()
        counts["posts"] = post_count
        print(f"[+] Posts migrated: {post_count}/{len(sqlite_posts)}")

        print("\n--- Migrating Post-Tag Associations ---")
        sqlite_pt_rows = sqlite_db.execute(select(post_tags)).all()
        pt_count = 0
        with pg_engine.begin() as conn:
            for row in sqlite_pt_rows:
                post_id = row._mapping["post_id"]
                tag_id = row._mapping["tag_id"]
                if post_id not in valid_post_ids:
                    continue
                tag_exists = pg_db.query(Tag).filter(Tag.id == tag_id).first()
                if not tag_exists:
                    print(f"[WARNING] Skipping post-tag association: tag_id '{tag_id}' does not exist in target tags.")
                    continue
                exists = conn.execute(
                    select(post_tags).where(
                        post_tags.c.post_id == post_id,
                        post_tags.c.tag_id == tag_id,
                    )
                ).first()
                if not exists:
                    conn.execute(
                        post_tags.insert().values(post_id=post_id, tag_id=tag_id)
                    )
                    pt_count += 1
                else:
                    pt_count += 1
        counts["post_tags"] = pt_count
        print(f"[+] Post-Tag links migrated: {pt_count}")

        print("\n--- Migrating Newsletter Subscribers ---")
        sqlite_subs = sqlite_db.query(NewsletterSubscriber).all()
        sub_count = 0
        for sub in sqlite_subs:
            existing = pg_db.query(NewsletterSubscriber).filter(NewsletterSubscriber.id == sub.id).first()
            if not existing:
                new_sub = NewsletterSubscriber(
                    id=sub.id,
                    email=sub.email,
                    is_active=sub.is_active,
                    subscribed_at=sub.subscribed_at,
                )
                pg_db.add(new_sub)
                sub_count += 1
        pg_db.commit()
        counts["subscribers"] = sub_count
        print(f"[+] Newsletter subscribers migrated: {sub_count}/{len(sqlite_subs)}")

        # H. Migrate Contact Messages
        print("\n--- Migrating Contact Correspondence ---")
        sqlite_msgs = sqlite_db.query(ContactMessage).all()
        msg_count = 0
        for msg in sqlite_msgs:
            existing = pg_db.query(ContactMessage).filter(ContactMessage.id == msg.id).first()
            if not existing:
                new_msg = ContactMessage(
                    id=msg.id,
                    name=msg.name,
                    email=msg.email,
                    subject=msg.subject,
                    message=msg.message,
                    is_read=msg.is_read,
                    created_at=msg.created_at,
                )
                pg_db.add(new_msg)
                msg_count += 1
        pg_db.commit()
        counts["contact_messages"] = msg_count
        print(f"[+] Contact messages migrated: {msg_count}/{len(sqlite_msgs)}")

        # 5. Fix PostgreSQL Auto-Increment Sequences
        print("\n[*] Aligning PostgreSQL auto-increment sequences...")
        with pg_engine.begin() as conn:
            for table_name in ["categories", "tags"]:
                try:
                    conn.execute(
                        text(
                            f"SELECT setval(pg_get_serial_sequence('{table_name}', 'id'), "
                            f"coalesce((SELECT max(id) FROM {table_name}), 1), "
                            f"(SELECT max(id) FROM {table_name}) IS NOT NULL);"
                        )
                    )
                    print(f"[+] Reset sequence for '{table_name}'")
                except Exception as seq_err:
                    print(f"[-] Note for '{table_name}' sequence: {seq_err}")

        print("\n" + "=" * 70)
        print("MIGRATION COMPLETED SUCCESSFULLY")
        print("=" * 70)
        for tbl, cnt in counts.items():
            print(f"  • {tbl.ljust(25)}: {cnt} records")
        print("=" * 70)

        # Update backend/.env automatically
        env_path = os.path.join(os.path.dirname(__file__), ".env")
        if os.path.exists(env_path):
            with open(env_path, "r", encoding="utf-8") as f:
                env_text = f.read()
            import re
            new_env_text = re.sub(
                r'DATABASE_URL\s*=\s*["\'].*?["\']',
                f'DATABASE_URL="{pg_url}"',
                env_text,
            )
            with open(env_path, "w", encoding="utf-8") as f:
                f.write(new_env_text)
            print(f"\n[+] Automatically configured backend/.env:")
            print(f"    DATABASE_URL=\"{pg_url}\"")
        print("\n")

    except Exception as e:
        pg_db.rollback()
        print(f"\n[ERROR] Migration failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        sqlite_db.close()
        pg_db.close()


def main():
    parser = argparse.ArgumentParser(description="Migrate BB Blogs data from SQLite to PostgreSQL.")
    parser.add_argument(
        "--sqlite-path",
        default=os.path.join(os.path.dirname(__file__), "bbblogs.db"),
        help="Path to the SQLite database file (default: bbblogs.db)",
    )
    parser.add_argument(
        "--pg-url",
        default=None,
        help="Target PostgreSQL database URL (defaults to configuration in .env)",
    )
    parser.add_argument(
        "--clean",
        action="store_true",
        help="Truncate target PostgreSQL tables before migration",
    )
    args = parser.parse_args()

    pg_url = get_pg_url(args.pg_url)
    run_migration(sqlite_path=args.sqlite_path, pg_url=pg_url, clean=args.clean)


if __name__ == "__main__":
    main()
