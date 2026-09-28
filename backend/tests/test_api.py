import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"


def test_get_posts(client):
    response = client.get("/api/v1/posts")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert data["total"] >= 4
    first_post = data["items"][0]
    assert "slug" in first_post
    assert "title" in first_post
    assert "coverImage" in first_post


def test_get_post_by_slug(client):
    response = client.get("/api/v1/posts/the-architecture-of-solitude")
    assert response.status_code == 200
    data = response.json()
    assert data["slug"] == "the-architecture-of-solitude"
    assert isinstance(data["content"], list)
    assert len(data["content"]) > 0
    assert "author" in data
    assert "tags" in data


def test_get_related_posts(client):
    response = client.get("/api/v1/posts/the-architecture-of-solitude/related")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


def test_get_categories(client):
    response = client.get("/api/v1/categories")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 4


def test_get_tags(client):
    response = client.get("/api/v1/tags")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


def test_newsletter_subscription(client):
    response = client.post("/api/v1/newsletter", json={"email": "reader@example.com"})
    assert response.status_code in [200, 201]


def test_contact_submission(client):
    response = client.post(
        "/api/v1/contact",
        json={
            "name": "Jane Reader",
            "email": "jane@example.com",
            "subject": "Article Query",
            "message": "Fascinating perspective on stoic architecture.",
        },
    )
    assert response.status_code in [200, 201]


def test_auth_login_and_me(client):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    token = data["access_token"]

    me_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_resp.status_code == 200
    me_data = me_resp.json()
    assert me_data["email"] == settings.INITIAL_ADMIN_EMAIL.lower()


def test_invalid_authentication_credentials(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "wrong_admin@example.com", "password": "WrongPassword123!"},
    )
    assert response.status_code == 401


def test_invalid_authentication_token(client):
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer totally-invalid-token-value"},
    )
    assert response.status_code == 401


def test_unauthorized_post_creation(client):
    response = client.post(
        "/api/v1/posts",
        json={
            "title": "Unauthorized Post",
            "slug": "unauthorized-post",
            "excerpt": "Excerpt",
            "content": ["Paragraph"],
            "cover_image": "/test.jpg",
            "category_id": 1,
            "author_id": "00000000-0000-0000-0000-000000000001",
        },
    )
    assert response.status_code == 401


def test_unauthorized_post_update(client):
    response = client.patch(
        "/api/v1/posts/00000000-0000-0000-0000-000000000001",
        json={"title": "Hacked Title"},
    )
    assert response.status_code == 401


def test_unauthorized_post_deletion(client):
    response = client.delete(
        "/api/v1/posts/00000000-0000-0000-0000-000000000001"
    )
    assert response.status_code == 401


def test_unauthorized_admin_endpoints(client):
    assert client.post("/api/v1/categories", json={"name": "X", "slug": "x"}).status_code == 401
    assert client.post("/api/v1/tags", json={"name": "Y", "slug": "y"}).status_code == 401
    assert client.get("/api/v1/newsletter/subscribers").status_code == 401
    assert client.get("/api/v1/contact").status_code == 401


def test_missing_post_404(client):
    response = client.get("/api/v1/posts/non-existent-dispatch-slug-xyz")
    assert response.status_code == 404


def test_invalid_post_id_format(client):
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    token = login_resp.json()["access_token"]
    response = client.patch(
        "/api/v1/posts/not-a-valid-uuid-identifier",
        json={"title": "Test"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 422


def test_duplicate_newsletter_subscription(client):
    email = "repeat_subscriber@example.com"
    r1 = client.post("/api/v1/newsletter", json={"email": email})
    assert r1.status_code in [200, 201]

    r2 = client.post("/api/v1/newsletter", json={"email": email})
    assert r2.status_code in [200, 201]


def test_invalid_newsletter_email(client):
    response = client.post("/api/v1/newsletter", json={"email": "not-an-email-address"})
    assert response.status_code == 422


def test_invalid_contact_submission(client):
    response = client.post(
        "/api/v1/contact",
        json={"name": "Tester", "email": "invalid-format"},
    )
    assert response.status_code == 422


def test_invalid_category_query(client):
    response = client.get("/api/v1/posts?category=nonexistent-category-slug-999")
    assert response.status_code == 200
    data = response.json()
    assert data["items"] == []
    assert data["total"] == 0


def test_pagination_limits(client):
    r_exceed = client.get("/api/v1/posts?limit=150")
    assert r_exceed.status_code == 422

    r_zero = client.get("/api/v1/posts?limit=0")
    assert r_zero.status_code == 422


def test_search_with_zero_results(client):
    response = client.get("/api/v1/posts?search=unmatched_query_zero_results_query_string")
    assert response.status_code == 200
    data = response.json()
    assert data["items"] == []
    assert data["total"] == 0


def test_admin_post_lifecycle(client):
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    authors_resp = client.get("/api/v1/authors")
    author_id = authors_resp.json()[0]["id"]
    categories_resp = client.get("/api/v1/categories")
    category_id = categories_resp.json()[0]["id"]

    create_resp = client.post(
        "/api/v1/posts",
        json={
            "title": "Audit Lifecycle Test Post",
            "slug": "audit-lifecycle-test-post",
            "subtitle": "Testing pre-deployment audit",
            "excerpt": "Short excerpt for lifecycle verification.",
            "content": ["Paragraph one.", "Paragraph two."],
            "cover_image": "/images/test-cover.jpg",
            "read_time": "3 MIN READ",
            "featured": False,
            "status": "published",
            "author_id": author_id,
            "category_id": category_id,
            "tags": ["Architecture"],
        },
        headers=headers,
    )
    assert create_resp.status_code == 201
    post_data = create_resp.json()
    post_id = post_data["id"]
    assert post_data["title"] == "Audit Lifecycle Test Post"

    update_resp = client.patch(
        f"/api/v1/posts/{post_id}",
        json={"title": "Updated Audit Lifecycle Post"},
        headers=headers,
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["title"] == "Updated Audit Lifecycle Post"

    delete_resp = client.delete(f"/api/v1/posts/{post_id}", headers=headers)
    assert delete_resp.status_code == 204

    get_deleted = client.get("/api/v1/posts/audit-lifecycle-test-post")
    assert get_deleted.status_code == 404


def test_wrong_password_correct_email(client):
    """Correct admin email with wrong password returns 401."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": "DefinitelyNotTheRealPassword!",
        },
    )
    assert response.status_code == 401


def test_me_unauthenticated_no_header(client):
    """/auth/me without any Authorization header or cookie returns 401."""
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_logout_clears_cookie(client):
    """After logout, the access_token cookie is cleared and /me is rejected."""
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    assert login_resp.status_code == 200
    assert "access_token" in login_resp.cookies

    me_resp = client.get("/api/v1/auth/me")
    assert me_resp.status_code == 200

    logout_resp = client.post("/api/v1/auth/logout")
    assert logout_resp.status_code == 204

    me_after = client.get("/api/v1/auth/me")
    assert me_after.status_code == 401


def test_create_post_invalid_author_or_category(client):
    """Post creation with non-existent author or category returns 400 instead of 500."""
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    bad_author_resp = client.post(
        "/api/v1/posts",
        json={
            "title": "Bad Author Post",
            "slug": "bad-author-post",
            "excerpt": "Excerpt",
            "content": ["Content"],
            "cover_image": "/img.jpg",
            "category_id": 1,
            "author_id": "00000000-0000-0000-0000-000000000099",
        },
        headers=headers,
    )
    assert bad_author_resp.status_code == 400
    assert "Author" in bad_author_resp.json()["detail"]

    authors_resp = client.get("/api/v1/authors")
    author_id = authors_resp.json()[0]["id"]
    bad_cat_resp = client.post(
        "/api/v1/posts",
        json={
            "title": "Bad Category Post",
            "slug": "bad-category-post",
            "excerpt": "Excerpt",
            "content": ["Content"],
            "cover_image": "/img.jpg",
            "category_id": 999999,
            "author_id": author_id,
        },
        headers=headers,
    )
    assert bad_cat_resp.status_code == 400
    assert "Category" in bad_cat_resp.json()["detail"]


def test_oauth2_token_login(client):
    """Test OAuth2 form login used by Swagger UI Authorize modal."""
    resp = client.post(
        "/api/v1/auth/token",
        data={
            "username": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

    token = data["access_token"]
    me_resp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == settings.INITIAL_ADMIN_EMAIL.lower()


def test_admin_portal_endpoints(client):
    """Test admin stats, admin post querying, status toggling, and author/category/tag management."""
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": settings.INITIAL_ADMIN_EMAIL,
            "password": settings.INITIAL_ADMIN_PASSWORD,
        },
    )
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Admin Stats
    stats_resp = client.get("/api/v1/admin/stats", headers=headers)
    assert stats_resp.status_code == 200
    stats = stats_resp.json()
    assert "posts_total" in stats
    assert "categories_count" in stats

    # 2. Admin Posts List
    admin_posts_resp = client.get("/api/v1/posts/admin", headers=headers)
    assert admin_posts_resp.status_code == 200
    data = admin_posts_resp.json()
    assert "items" in data
    assert len(data["items"]) > 0

    first_post_id = data["items"][0]["id"]

    # 3. Admin Post by ID
    post_detail_resp = client.get(f"/api/v1/posts/admin/{first_post_id}", headers=headers)
    assert post_detail_resp.status_code == 200
    post_detail = post_detail_resp.json()
    assert post_detail["id"] == first_post_id
    assert "categoryId" in post_detail
    assert "authorId" in post_detail

    # 4. Status Toggle
    toggle_resp = client.patch(f"/api/v1/posts/{first_post_id}/status", headers=headers)
    assert toggle_resp.status_code == 200
    # Toggle back to original
    toggle_back = client.patch(f"/api/v1/posts/{first_post_id}/status", headers=headers)
    assert toggle_back.status_code == 200

    # 5. Author Management
    new_author_resp = client.post(
        "/api/v1/authors",
        json={"name": "Test Contributor", "role": "Philosopher", "bio": "Testing author creation."},
        headers=headers,
    )
    assert new_author_resp.status_code == 201
    author_id = new_author_resp.json()["id"]

    # Update Author
    up_author_resp = client.patch(
        f"/api/v1/authors/{author_id}",
        json={"name": "Test Contributor Updated"},
        headers=headers,
    )
    assert up_author_resp.status_code == 200
    assert up_author_resp.json()["name"] == "Test Contributor Updated"

    # Delete Author
    del_author_resp = client.delete(f"/api/v1/authors/{author_id}", headers=headers)
    assert del_author_resp.status_code == 204

    # 6. Category Management
    new_cat_resp = client.post(
        "/api/v1/categories",
        json={"name": "TEMPORARY CATEGORY", "slug": "temp-cat"},
        headers=headers,
    )
    assert new_cat_resp.status_code == 201
    cat_id = new_cat_resp.json()["id"]

    up_cat_resp = client.patch(
        f"/api/v1/categories/{cat_id}",
        json={"name": "RENAMED CATEGORY"},
        headers=headers,
    )
    assert up_cat_resp.status_code == 200
    assert up_cat_resp.json()["name"] == "RENAMED CATEGORY"

    del_cat_resp = client.delete(f"/api/v1/categories/{cat_id}", headers=headers)
    assert del_cat_resp.status_code == 204

    # 7. Tag Management
    new_tag_resp = client.post(
        "/api/v1/tags",
        json={"name": "TempTag", "slug": "temp-tag"},
        headers=headers,
    )
    assert new_tag_resp.status_code == 201
    tag_id = new_tag_resp.json()["id"]

    up_tag_resp = client.patch(
        f"/api/v1/tags/{tag_id}",
        json={"name": "UpdatedTag"},
        headers=headers,
    )
    assert up_tag_resp.status_code == 200

    del_tag_resp = client.delete(f"/api/v1/tags/{tag_id}", headers=headers)
    assert del_tag_resp.status_code == 204


