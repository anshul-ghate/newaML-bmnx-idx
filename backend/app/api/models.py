"""
Model registry API routes.
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db
from app.utils.security import get_current_active_user
import structlog

logger = structlog.get_logger()
router = APIRouter()


@router.get("/experiment/{experiment_id}")
def list_model_versions_by_experiment(
    experiment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """List all model versions for an experiment."""
    # Verify experiment access
    experiment = db.query(models.Experiment).filter(
        models.Experiment.id == experiment_id
    ).first()
    
    if not experiment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experiment not found"
        )
    
    # Verify project ownership
    project = db.query(models.Project).filter(
        models.Project.id == experiment.project_id,
        models.Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    model_versions = db.query(models.ModelVersion).filter(
        models.ModelVersion.experiment_id == experiment_id
    ).all()
    
    return model_versions


@router.get("/project/{project_id}")
def list_models_by_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """List all models for a project."""
    # Verify project ownership
    project = db.query(models.Project).filter(
        models.Project.id == project_id,
        models.Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Get all experiments for the project
    experiments = db.query(models.Experiment).filter(
        models.Experiment.project_id == project_id,
        models.Experiment.status == "completed"
    ).all()
    
    return experiments
