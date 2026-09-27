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

## 4. Configuration

Copy `.env.example` to `.env` and adjust your PostgreSQL credentials if different:

```bash
cp .env.example .env
```

Default connection string:
```text
postgresql+psycopg2://postgres:postgres_password@localhost:5432/bbblogs_db
```

Ensure the PostgreSQL database exists:
```sql
CREATE DATABASE bbblogs_db;
```

## 5. Database Migrations & Seeding

Run Alembic migrations:

```bash
# Generate initial migration if not already created:
alembic revision --autogenerate -m "initial_schema"

# Apply migrations:
alembic upgrade head
```

Populate initial mock articles, categories, tags, authors, and admin user:

```bash
python seed.py
```

Initial Admin credentials (configured in `.env`):
- **Email**: `admin@bbblogs.org`
- **Password**: `ChangeThisPassword123!`

## 6. Run Development Server

```bash
uvicorn app.main:app --reload --port 8000
```

- API Base URL: `http://127.0.0.1:8000`
- Swagger Interactive Documentation: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
- Health check: `http://127.0.0.1:8000/health`
