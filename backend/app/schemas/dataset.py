"""
Pydantic schemas for Dataset model.
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class DatasetBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    data_type: str = Field(..., pattern="^(tabular|text|image)$")


class DatasetCreate(DatasetBase):
    project_id: int


class DatasetOut(DatasetBase):
    id: int
    file_path: str
    file_size: int
    file_type: str
    num_rows: Optional[int]
    num_columns: Optional[int]
    columns_info: Optional[str]
    project_id: int
    uploaded_by: int
    created_at: datetime
    
    class Config:
        from_attributes = True
