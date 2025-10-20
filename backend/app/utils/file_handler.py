"""
File handling utilities for dataset uploads and model storage.
"""
import os
import hashlib
import shutil
from pathlib import Path
from typing import Optional, Tuple, Dict, Any
import pandas as pd
import numpy as np
from fastapi import UploadFile, HTTPException
import structlog

from app.config import settings

logger = structlog.get_logger()

# Allowed file extensions
ALLOWED_EXTENSIONS = {
    'tabular': {'.csv', '.xlsx', '.xls', '.parquet'},
    'text': {'.csv', '.txt', '.json'},
    'image': {'.jpg', '.jpeg', '.png', '.bmp', '.tiff'}
}

MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB


def ensure_directory_exists(directory: str) -> None:
    """Ensure directory exists, create if not."""
    Path(directory).mkdir(parents=True, exist_ok=True)


def get_file_hash(file_path: str) -> str:
    """Calculate SHA-256 hash of file."""
    hash_sha256 = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            hash_sha256.update(chunk)
    return hash_sha256.hexdigest()


def validate_file_upload(file: UploadFile, data_type: str) -> None:
    """Validate uploaded file."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected")
    
    # Check file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS.get(data_type, set()):
        raise HTTPException(
            status_code=400, 
            detail=f"File type {file_ext} not allowed for {data_type} data"
        )
    
    # Check file size (this is approximate as we haven't read the full file yet)
    file.file.seek(0, 2)  # Seek to end
    file_size = file.file.tell()
    file.file.seek(0)  # Reset to beginning
    
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400, 
            detail=f"File size {file_size} exceeds maximum allowed size {MAX_FILE_SIZE}"
        )


async def save_uploaded_file(file: UploadFile, user_id: int, project_id: int) -> Tuple[str, int]:
    """Save uploaded file and return path and size."""
    # Create directory structure
    upload_dir = Path(settings.uploads_dir) / str(user_id) / str(project_id)
    ensure_directory_exists(str(upload_dir))
    
    # Generate unique filename
    timestamp = pd.Timestamp.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{timestamp}_{file.filename}"
    file_path = upload_dir / safe_filename
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        file_size = len(content)
        logger.info("File saved successfully", path=str(file_path), size=file_size)
        return str(file_path), file_size
        
    except Exception as e:
        logger.error("Failed to save file", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to save file")


def analyze_tabular_data(file_path: str) -> Dict[str, Any]:
    """Analyze tabular data and return metadata."""
    try:
        # Determine file type and read accordingly
        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        elif file_path.endswith(('.xlsx', '.xls')):
            df = pd.read_excel(file_path)
        elif file_path.endswith('.parquet'):
            df = pd.read_parquet(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_path}")
        
        # Basic statistics
        num_rows, num_columns = df.shape
        
        # Column analysis
        columns_info = {}
        for col in df.columns:
            col_data = df[col]
            columns_info[col] = {
                'dtype': str(col_data.dtype),
                'null_count': int(col_data.isnull().sum()),
                'unique_count': int(col_data.nunique()),
                'sample_values': col_data.dropna().head(5).tolist()
            }
            
            # Add statistics for numeric columns
            if pd.api.types.is_numeric_dtype(col_data):
                columns_info[col].update({
                    'mean': float(col_data.mean()) if not col_data.isnull().all() else None,
                    'std': float(col_data.std()) if not col_data.isnull().all() else None,
                    'min': float(col_data.min()) if not col_data.isnull().all() else None,
                    'max': float(col_data.max()) if not col_data.isnull().all() else None
                })
        
        return {
            'num_rows': num_rows,
            'num_columns': num_columns,
            'columns_info': columns_info,
            'memory_usage': df.memory_usage(deep=True).sum(),
            'dtypes_summary': df.dtypes.value_counts().to_dict()
        }
        
    except Exception as e:
        logger.error("Failed to analyze tabular data", file_path=file_path, error=str(e))
        raise HTTPException(status_code=500, detail=f"Failed to analyze data: {str(e)}")


def cleanup_file(file_path: str) -> None:
    """Safely delete a file."""
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            logger.info("File deleted", path=file_path)
    except Exception as e:
        logger.error("Failed to delete file", path=file_path, error=str(e))
