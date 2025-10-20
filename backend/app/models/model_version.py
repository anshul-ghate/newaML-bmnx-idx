"""
Model version model for model registry.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class ModelVersion(Base):
    __tablename__ = "model_versions"
    
    id = Column(Integer, primary_key=True, index=True)
    version = Column(String(20), nullable=False)  # v1.0.0
    algorithm = Column(String(50), nullable=False)
    model_path = Column(String(500), nullable=False)
    model_size = Column(Integer, nullable=True)  # bytes
    
    # Performance
    metrics = Column(JSON, nullable=False)
    
    # Deployment
    is_deployed = Column(Boolean, default=False)
    deployment_endpoint = Column(String(200), nullable=True)
    
    # Metadata
    hyperparameters = Column(JSON, nullable=True)
    feature_importance = Column(JSON, nullable=True)
    training_data_hash = Column(String(64), nullable=True)
    notes = Column(Text, nullable=True)
    
    # Foreign keys
    experiment_id = Column(Integer, ForeignKey("experiments.id", ondelete="CASCADE"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    experiment = relationship("Experiment", back_populates="model_versions")
