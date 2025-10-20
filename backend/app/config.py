"""
Configuration management using Pydantic Settings.
Loads from environment variables and .env file.
"""
from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    # Application
    app_name: str = Field(default="newaML-backend", env="APP_NAME")
    host: str = Field(default="0.0.0.0", env="HOST")
    port: int = Field(default=8051, env="PORT")
    
    # Database
    database_url: str = Field(default="sqlite:///./newaml.db", env="DATABASE_URL")
    
    # Security
    jwt_secret_key: str = Field(..., env="JWT_SECRET_KEY")
    jwt_algorithm: str = Field(default="HS256", env="JWT_ALGORITHM")
    access_token_expire_minutes: int = Field(default=1440, env="ACCESS_TOKEN_EXPIRE_MINUTES")
    
    # Storage
    uploads_dir: str = Field(default="./uploads", env="UPLOADS_DIR")
    models_dir: str = Field(default="./models", env="MODELS_DIR")
    
    # CORS
    frontend_url: str = Field(default="http://localhost:8311", env="FRONTEND_URL")
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
