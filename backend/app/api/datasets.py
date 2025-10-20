"""
Datasets API routes.
"""
import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app import models, schemas
from app.database import get_db
from app.utils.security import get_current_active_user
from app.utils.file_handler import (
    validate_file_upload, save_uploaded_file, analyze_tabular_data
)
import structlog

logger = structlog.get_logger()
router = APIRouter()


@router.post("/upload", response_model=schemas.DatasetOut, status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: UploadFile = File(...),
    name: str = Form(...),
    data_type: str = Form(...),
    project_id: int = Form(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Upload a new dataset."""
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
    
    # Validate file
    validate_file_upload(file, data_type)
    
    # Save file
    file_path, file_size = await save_uploaded_file(file, current_user.id, project_id)
    
    # Analyze data if tabular
    columns_info = None
    num_rows = None
    num_columns = None
    
    if data_type == "tabular":
        try:
            analysis = analyze_tabular_data(file_path)
            num_rows = analysis['num_rows']
            num_columns = analysis['num_columns']
            columns_info = json.dumps(analysis['columns_info'])
        except Exception as e:
            logger.warning("Failed to analyze dataset", error=str(e))
    
    # Create database record
    db_dataset = models.Dataset(
        name=name,
        file_path=file_path,
        file_size=file_size,
        file_type=file.filename.split('.')[-1].lower(),
        num_rows=num_rows,
        num_columns=num_columns,
        columns_info=columns_info,
        data_type=data_type,
        project_id=project_id,
        uploaded_by=current_user.id
    )
    
    db.add(db_dataset)
    db.commit()
    db.refresh(db_dataset)
    
    logger.info("Dataset uploaded", dataset_id=db_dataset.id, project_id=project_id, user=current_user.username)
    return db_dataset


@router.get("/project/{project_id}", response_model=List[schemas.DatasetOut])
def list_datasets_by_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """List all datasets for a specific project."""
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
    
    datasets = db.query(models.Dataset).filter(
        models.Dataset.project_id == project_id
    ).all()
    
    return datasets


@router.get("/{dataset_id}", response_model=schemas.DatasetOut)
def get_dataset(
    dataset_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Get a specific dataset."""
    dataset = db.query(models.Dataset).filter(
        models.Dataset.id == dataset_id
    ).first()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    # Verify project ownership
    project = db.query(models.Project).filter(
        models.Project.id == dataset.project_id,
        models.Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return dataset


@router.delete("/{dataset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dataset(
    dataset_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    """Delete a dataset."""
    dataset = db.query(models.Dataset).filter(
        models.Dataset.id == dataset_id
    ).first()
    
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found"
        )
    
    # Verify project ownership
    project = db.query(models.Project).filter(
        models.Project.id == dataset.project_id,
        models.Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Delete file
    from app.utils.file_handler import cleanup_file
    cleanup_file(dataset.file_path)
    
    # Delete database record
    db.delete(dataset)
    db.commit()
    
    logger.info("Dataset deleted", dataset_id=dataset_id, user=current_user.username)
    return None
