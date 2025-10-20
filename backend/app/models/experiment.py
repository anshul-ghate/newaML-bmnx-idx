"""
Experiment model for tracking training runs.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Experiment(Base):
    __tablename__ = "experiments"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    experiment_type = Column(String(50), nullable=False)  # tabular, nlp, vision
    task_type = Column(String(50), nullable=False)  # classification, regression
    status = Column(String(20), default="pending")  # pending, running, completed, failed
    
    # Configuration
    config = Column(JSON, nullable=True)  # Training configuration
    
    # Results
    best_algorithm = Column(String(50), nullable=True)
    best_score = Column(Float, nullable=True)
    metrics = Column(JSON, nullable=True)  # All metrics as JSON
    model_path = Column(String(500), nullable=True)
    
    # Metadata
    training_time = Column(Float, nullable=True)  # seconds
    error_message = Column(Text, nullable=True)
    
    # Foreign keys
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    dataset_id = Column(Integer, ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    project = relationship("Project", back_populates="experiments")
    dataset = relationship("Dataset", back_populates="experiments")
    model_versions = relationship("ModelVersion", back_populates="experiment", cascade="all, delete-orphan")
