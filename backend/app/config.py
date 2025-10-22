"""
Configuration management using Pydantic Settings.
Fixed: Use absolute path for SQLite database to avoid file creation errors.
"""
import os
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field


# Get the backend directory (parent of app/)
BACKEND_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BACKEND_DIR / "newaml.db"


class Settings(BaseSettings):
    # Application
    app_name: str = Field(default="newaML-backend", env="APP_NAME")
    host: str = Field(default="0.0.0.0", env="HOST")
    port: int = Field(default=8051, env="PORT")
    
    # Database - Use absolute path for SQLite
    database_url: str = Field(..., env="DATABASE_URL")
    
    # Security
    jwt_secret_key: str = Field(..., env="JWT_SECRET_KEY")
    jwt_algorithm: str = Field(default="HS256", env="JWT_ALGORITHM")
    access_token_expire_minutes: int = Field(default=1440, env="ACCESS_TOKEN_EXPIRE_MINUTES")
    
    # Storage - Use absolute paths
    uploads_dir: str = Field(default=str(BACKEND_DIR / "uploads"), env="UPLOADS_DIR")
    models_dir: str = Field(default=str(BACKEND_DIR / "models"), env="MODELS_DIR")
    
    # CORS
    frontend_url: str = Field(default="http://localhost:8311", env="FRONTEND_URL")
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()