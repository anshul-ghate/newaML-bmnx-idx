"""
AutoML training API routes.
"""
import json
from typing import Optional, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from app import models, schemas
from app.database import get_db
from app.utils.security import get_current_active_user
from app.core.automl_tabular import TabularAutoML
from app.core.automl_nlp import NLPAutoML
from app.core.automl_vision import VisionAutoML
from app.config import settings
from pathlib import Path
import structlog

logger = structlog.get_logger()
router = APIRouter()


class TrainingRequest(BaseModel):
    """Training request schema."""
    experiment_name: str = Field(..., min_length=1, max_length=100)
    project_id: int
    dataset_id: int
    experiment_type: str = Field(..., pattern="^(tabular|nlp|vision)$")
    task_type: str = Field(..., pattern="^(classification|regression)$")
    target_column: str
    text_column: Optional[str] = None  # For NLP
    image_column: Optional[str] = None  # For Vision
    config: Optional[Dict[str, Any]] = None


class TrainingResponse(BaseModel):
    """Training response schema."""
    experiment_id: int
    status: str
    message: str


def run_tabular_training(experiment_id: int, dataset_path: str, target_column: str, 
                        config: Optional[Dict[str, Any]], db: Session):
    """Background task for tabular AutoML training."""
    try:
        # Update status to running
        experiment = db.query(models.Experiment).filter(models.Experiment.id == experiment_id).first()
        experiment.status = "running"
        db.commit()
        
        logger.info("Starting tabular training", experiment_id=experiment_id)
        
        # Train model
        automl = TabularAutoML()
        result = automl.train(dataset_path, target_column, config)
        
        if result['status'] == 'completed':
            # Save model
            model_dir = Path(settings.models_dir) / str(experiment_id)
            model_dir.mkdir(parents=True, exist_ok=True)
            model_path = str(model_dir / "model.joblib")
            
            automl.save_model(model_path)
            
            # Update experiment
            experiment.status = "completed"
            experiment.best_algorithm = result['best_algorithm']
            experiment.best_score = result['best_score']
            experiment.metrics = result['all_results']
            experiment.model_path = model_path
            experiment.training_time = result['training_time']
            experiment.completed_at = datetime.utcnow()
            
            logger.info("Tabular training completed", experiment_id=experiment_id, best_score=result['best_score'])
        else:
            experiment.status = "failed"
            experiment.error_message = result.get('error_message', 'Unknown error')
            logger.error("Tabular training failed", experiment_id=experiment_id, error=experiment.error_message)
        
        db.commit()
        
    except Exception as e:
        logger.error("Training task failed", experiment_id=experiment_id, error=str(e))
        experiment = db.query(models.Experiment).filter(models.Experiment.id == experiment_id).first()
        experiment.status = "failed"
        experiment.error_message = str(e)
        db.commit()


def run_nlp_training(experiment_id: int, dataset_path: str, text_column: str,
                    target_column: str, config: Optional[Dict[str, Any]], db: Session):
    """Background task for NLP AutoML training."""
    try:
        # Update status to running
        experiment = db.query(models.Experiment).filter(models.Experiment.id == experiment_id).first()
        experiment.status = "running"
        db.commit()
        
        logger.info("Starting NLP training", experiment_id=experiment_id)
        
        # Train model
        automl = NLPAutoML()
        result = automl.train(dataset_path, text_column, target_column, config)
        
        if result['status'] == 'completed':
            # Save model
            model_dir = Path(settings.models_dir) / str(experiment_id)
            model_dir.mkdir(parents=True, exist_ok=True)
            
            automl.save_model(str(model_dir))
            
            # Update experiment
            experiment.status = "completed"
            experiment.best_algorithm = result['model_name']
            experiment.best_score = result['best_score']
            experiment.metrics = result['metrics']
            experiment.model_path = str(model_dir)
            experiment.training_time = result['training_time']
            experiment.completed_at = datetime.utcnow()
            
            logger.info("NLP training completed", experiment_id=experiment_id, best_score=result['best_score'])
        else:
            experiment.status = "failed"
            experiment.error_message = result.get('error_message', 'Unknown error')
            logger.error("NLP training failed", experiment_id=experiment_id, error=experiment.error_message)
        
        db.commit()
        
    except Exception as e:
        logger.error("NLP training task failed", experiment_id=experiment_id, error=str(e))
        experiment = db.query(models.Experiment).filter(models.Experiment.id == experiment_id).first()
        experiment.status = "failed"
        experiment.error_message = str(e)
        db.commit()


def run_vision_training(experiment_id: int, dataset_path: str, image_column: str,
                       target_column: str, config: Optional[Dict[str, Any]], db: Session):
    """Background task for Vision AutoML training."""
    try:
        # Update status to running
        experiment = db.query(models.Experiment).filter(models.Experiment.id == experiment_id).first()
        experiment.status = "running"
        db.commit()
        
        logger.info("Starting vision training", experiment_id=experiment_id)
        
        # Train model
        automl = VisionAutoML()
        result = automl.train(dataset_path, image_column, target_column, config)
        
        if result['status'] == 'completed':
            # Save model
            model_dir = Path(settings.models_dir) / str(experiment_id)
            model_dir.mkdir(parents=True, exist_ok=True)
            
            automl.save_model(str(model_dir))
            
            # Update experiment
            experiment.status = "completed"
            experiment.best_algorithm = result['model_name']
            experiment.best_score = result['best_score']
            experiment.metrics = result['metrics']
            experiment.model_path = str(model_dir)
            experiment.training_time = result['training_time']
            experiment.completed_at = datetime.utcnow()
            
            logger.info("Vision training completed", experiment_id=experiment_id, best_score=result['best_score'])
        else:
            experiment.status = "failed"
            experiment.error_message = result.get('error_message', 'Unknown error')
            logger.error("Vision training failed", experiment_id=experiment_id, error=experiment.error_message)
        
        db.commit()
        
    except Exception as e:
        logger.error("Vision training task failed", experiment_id=experiment_id, error=str(e))
        experiment = db.query(models.Experiment).filter(models.Experiment.id == experiment_id).first()
        experiment.status = "failed"
        experiment.error_message = str(e)
        db.commit()


@router.post("/train", response_model=TrainingResponse, status_code=status.HTTP_202_ACCEPTED)
def start_training(
    request: TrainingRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Start AutoML training."""
    # Verify project ownership
    project = db.query(models.Project).filter(
        models.Project.id == request.project_id,
        models.Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Verify dataset exists
    dataset = db.query(models.Dataset).filter(
        models.Dataset.id == request.dataset_id,
        models.Dataset.project_id == request.project_id
    ).first()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    # Validate experiment type matches dataset type
    if request.experiment_type == "tabular" and dataset.data_type != "tabular":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dataset type must be 'tabular' for tabular experiments"
        )
    elif request.experiment_type == "nlp" and dataset.data_type != "text":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dataset type must be 'text' for NLP experiments"
        )
    elif request.experiment_type == "vision" and dataset.data_type != "image":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dataset type must be 'image' for vision experiments"
        )
    
    # Create experiment record
    db_experiment = models.Experiment(
        name=request.experiment_name,
        experiment_type=request.experiment_type,
        task_type=request.task_type,
        status="pending",
        config=request.config,
        project_id=request.project_id,
        dataset_id=request.dataset_id,
        created_by=current_user.id
    )
    
    db.add(db_experiment)
    db.commit()
    db.refresh(db_experiment)
    
    # Start background training task
    if request.experiment_type == "tabular":
        background_tasks.add_task(
            run_tabular_training,
            db_experiment.id,
            dataset.file_path,
            request.target_column,
            request.config,
            db
        )
    elif request.experiment_type == "nlp":
        if not request.text_column:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="text_column is required for NLP experiments"
            )
        background_tasks.add_task(
            run_nlp_training,
            db_experiment.id,
            dataset.file_path,
            request.text_column,
            request.target_column,
            request.config,
            db
        )
    elif request.experiment_type == "vision":
        if not request.image_column:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="image_column is required for vision experiments"
            )
        background_tasks.add_task(
            run_vision_training,
            db_experiment.id,
            dataset.file_path,
            request.image_column,
            request.target_column,
            request.config,
            db
        )
    
    logger.info("Training started", experiment_id=db_experiment.id, type=request.experiment_type)
    
    return TrainingResponse(
        experiment_id=db_experiment.id,
        status="pending",
        message="Training started successfully"
    )


@router.get("/experiments/{experiment_id}", response_model=schemas.ExperimentOut)
def get_experiment(
    experiment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get experiment details."""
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
    
    return experiment


@router.get("/experiments/project/{project_id}", response_model=list[schemas.ExperimentOut])
def list_experiments_by_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """List all experiments for a project."""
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
    
    experiments = db.query(models.Experiment).filter(
        models.Experiment.project_id == project_id
    ).order_by(models.Experiment.created_at.desc()).all()
    
    return experiments
