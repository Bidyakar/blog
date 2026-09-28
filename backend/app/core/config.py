import os
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "BB Blogs API"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    FRONTEND_ORIGIN: str = "http://localhost:3000"

    # Database
    DATABASE_URL: Optional[str] = None
    POSTGRES_SERVER: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres_password"
    POSTGRES_DB: str = "bbblogs_db"

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        if self.DATABASE_URL:
            if self.DATABASE_URL.startswith("postgres://"):
                return self.DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)
            if (
                self.DATABASE_URL.startswith("sqlite:///./")
                and not os.path.exists("./bbblogs.db")
                and os.path.exists("./backend/bbblogs.db")
            ):
                return "sqlite:///./backend/bbblogs.db"
            return self.DATABASE_URL
        return (
            f"postgresql+psycopg2://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@"
            f"{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )

    # JWT Authentication
    SECRET_KEY: str = "development-secret-key-replace-in-production"
    JWT_SECRET: Optional[str] = None
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    JWT_EXPIRATION: Optional[int] = None

    @property
    def effective_secret_key(self) -> str:
        return self.JWT_SECRET or self.SECRET_KEY

    @property
    def effective_access_token_expire_minutes(self) -> int:
        return self.JWT_EXPIRATION or self.ACCESS_TOKEN_EXPIRE_MINUTES

    # Initial Admin Seed
    INITIAL_ADMIN_EMAIL: str = "admin@bbblogs.org"
    INITIAL_ADMIN_PASSWORD: str = "ChangeThisPassword123!"
    INITIAL_ADMIN_FULL_NAME: str = "BB Blogs Admin"

    # CORS origins
    CORS_ORIGINS_RAW: Optional[str] = None

    @property
    def CORS_ORIGINS(self) -> List[str]:
        if self.CORS_ORIGINS_RAW:
            return [origin.strip() for origin in self.CORS_ORIGINS_RAW.split(",") if origin.strip()]
        return [
            self.FRONTEND_ORIGIN,
            "http://127.0.0.1:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3001",
        ]

    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

