"""
Dataset model for tracking uploaded data.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, BigInteger
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Dataset(Base):
    __tablename__ = "datasets"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(BigInteger, nullable=False)  # in bytes
    file_type = Column(String(20), nullable=False)  # csv, excel, parquet
    num_rows = Column(Integer, nullable=True)
    num_columns = Column(Integer, nullable=True)
    columns_info = Column(Text, nullable=True)  # JSON string
    data_type = Column(String(20), nullable=False)  # tabular, text, image
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    project = relationship("Project", back_populates="datasets")
    experiments = relationship("Experiment", back_populates="dataset")
