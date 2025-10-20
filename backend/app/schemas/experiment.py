"""
Pydantic schemas for Experiment model.
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any


class ExperimentBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    experiment_type: str = Field(..., pattern="^(tabular|nlp|vision)$")
    task_type: str = Field(..., pattern="^(classification|regression)$")


class ExperimentCreate(ExperimentBase):
    project_id: int
    dataset_id: int
    config: Optional[Dict[str, Any]] = None


class ExperimentOut(ExperimentBase):
    id: int
    status: str
    best_algorithm: Optional[str]
    best_score: Optional[float]
    metrics: Optional[Dict[str, Any]]
    model_path: Optional[str]
    training_time: Optional[float]
    error_message: Optional[str]
    project_id: int
    dataset_id: int
    created_by: int
    created_at: datetime
    completed_at: Optional[datetime]
    
    class Config:
        from_attributes = True
