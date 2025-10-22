"""
Main FastAPI application.
Fixed: Create necessary directories before database initialization.
"""
import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import structlog

# Fix: Ensure backend directory exists for the SQLite file
backend_dir = Path(__file__).resolve().parent.parent
backend_dir.mkdir(parents=True, exist_ok=True)

from app.config import settings
from app.database import init_db
from app.api import auth, projects, datasets, automl, models as model_api

# Configure structured logging
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
        structlog.processors.JSONRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()

# Create FastAPI app
app = FastAPI(
    title=settings.app_name,
    description="Production-ready Multi-modal AutoML Platform",
    version="1.0.0",
    docs_url="/docs",  # Ensure docs are enabled
    redoc_url="/redoc",  # Ensure ReDoc is enabled
    openapi_url="/openapi.json"  # Ensure OpenAPI schema is available
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:8311", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    """Initialize application on startup."""
    logger.info("Starting application", app_name=settings.app_name)
    
    # Create necessary directories BEFORE database initialization
    try:
        Path(settings.uploads_dir).mkdir(parents=True, exist_ok=True)
        logger.info("Created uploads directory", path=settings.uploads_dir)
    except Exception as e:
        logger.error("Failed to create uploads directory", error=str(e))
    
    try:
        Path(settings.models_dir).mkdir(parents=True, exist_ok=True)
        logger.info("Created models directory", path=settings.models_dir)
    except Exception as e:
        logger.error("Failed to create models directory", error=str(e))
    
    # Initialize database (creates tables)
    try:
        init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error("Database initialization failed", error=str(e))
        raise


# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(projects.router, prefix="/api/projects", tags=["Projects"])
app.include_router(datasets.router, prefix="/api/datasets", tags=["Datasets"])
app.include_router(automl.router, prefix="/api/automl", tags=["AutoML"])
app.include_router(model_api.router, prefix="/api/models", tags=["Models"])


@app.get("/", tags=["Root"])
def root():
    """Root endpoint."""
    return {
        "message": "newaML AutoML Platform API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
        "openapi": "/openapi.json"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app_name": settings.app_name
    }