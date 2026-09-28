# BB Blogs — Backend API

FastAPI REST backend with PostgreSQL, SQLAlchemy 2.0, Alembic, and Pydantic. Designed specifically for the BB Blogs Next.js editorial frontend.

## 1. Prerequisites

- Python 3.10+
- PostgreSQL server running locally or via Docker

## 2. Setup Virtual Environment

Navigate to the `backend/` directory:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell)**:
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
- **Linux / macOS**:
  ```bash
  source .venv/bin/activate
  ```

## 3. Install Dependencies

```bash
pip install -r requirements.txt
```

## 4. PostgreSQL Database Migration (From SQLite to PostgreSQL)

If you currently have your blog running with the SQLite database (`bbblogs.db`), you can migrate all data directly to PostgreSQL with 1 command.

### Option A: Local Docker PostgreSQL
Start PostgreSQL with Docker Compose from the project root:
```bash
docker compose up -d
```

### Option B: Local / Cloud PostgreSQL Service
Ensure your PostgreSQL database exists:
```sql
CREATE DATABASE bbblogs_db;
```

### Run Migration Script
From the `backend` directory:
```bash
python migrate_sqlite_to_postgres.py
```

Or specify custom paths and connection strings:
```bash
python migrate_sqlite_to_postgres.py --sqlite-path ./bbblogs.db --pg-url postgresql+psycopg2://postgres:YOUR_PASSWORD@localhost:5432/bbblogs_db
```

The migration script:
1. Automatically verifies tables & creates schemas on PostgreSQL
2. Migrates admin users, authors, categories, tags, posts, post-tag links, newsletter subscribers, and reader messages
3. Resets PostgreSQL auto-increment sequences for tables with integer primary keys (`categories`, `tags`)
4. Verifies row counts match

After migration, update your `backend/.env` file:
```env
# Switch from SQLite to PostgreSQL:
# DATABASE_URL="sqlite:///./bbblogs.db"
DATABASE_URL="postgresql+psycopg2://postgres:YOUR_PASSWORD@localhost:5432/bbblogs_db"
```

## 5. Seeding Fresh Database (Alternative)

To seed a fresh database with default editorial content and admin credentials:

```bash
python seed.py
```

Initial Admin credentials (configured in `.env`):
- **Email**: `admin@bbblogs.com`
- **Password**: `Bbishere#45`

## 6. Run Development Server

```bash
uvicorn app.main:app --reload --port 8000
```

- API Base URL: `http://127.0.0.1:8000`
- Swagger Interactive Documentation: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
- Health check: `http://127.0.0.1:8000/health`

## 7. Run Test Suite

```bash
pytest tests/test_api.py -v
```
