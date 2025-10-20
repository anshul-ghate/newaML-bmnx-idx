"""
Production-ready Computer Vision AutoML Engine.
Supports image classification using transfer learning.
"""
import time
import json
import os
from pathlib import Path
from typing import Dict, Any, Optional, List, Tuple
import pandas as pd
import numpy as np
from PIL import Image
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torchvision import models, transforms
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import structlog

from app.config import settings

logger = structlog.get_logger()


class ImageDataset(Dataset):
    """Custom dataset for image loading."""
    
    def __init__(self, image_paths: List[str], labels: List[int], transform=None):
        self.image_paths = image_paths
        self.labels = labels
        self.transform = transform
    
    def __len__(self):
        return len(self.image_paths)
    
    def __getitem__(self, idx):
        image_path = self.image_paths[idx]
        label = self.labels[idx]
        
        # Load image
        image = Image.open(image_path).convert('RGB')
        
        if self.transform:
            image = self.transform(image)
        
        return image, label


class VisionAutoML:
    """
    Production-ready Computer Vision AutoML Engine.
    Handles image classification using transfer learning with pre-trained models.
    """
    
    def __init__(self):
        self.model = None
        self.label_map = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model_name = "resnet50"
        
        # Image transforms
        self.train_transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(10),
            transforms.ColorJitter(brightness=0.2, contrast=0.2),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
        self.test_transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
    
    def load_pretrained_model(self, num_classes: int, model_name: str = "resnet50"):
        """Load a pre-trained model and modify the final layer."""
        if model_name == "resnet50":
            model = models.resnet50(pretrained=True)
            num_features = model.fc.in_features
            model.fc = nn.Linear(num_features, num_classes)
        elif model_name == "efficientnet_b0":
            model = models.efficientnet_b0(pretrained=True)
            num_features = model.classifier[1].in_features
            model.classifier[1] = nn.Linear(num_features, num_classes)
        elif model_name == "mobilenet_v2":
            model = models.mobilenet_v2(pretrained=True)
            num_features = model.classifier[1].in_features
            model.classifier[1] = nn.Linear(num_features, num_classes)
        else:
            raise ValueError(f"Unsupported model: {model_name}")
        
        return model
    
    def train_epoch(self, model, dataloader, criterion, optimizer, device):
        """Train for one epoch."""
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        
        for images, labels in dataloader:
            images, labels = images.to(device), labels.to(device)
            
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item()
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()
        
        epoch_loss = running_loss / len(dataloader)
        epoch_acc = 100. * correct / total
        return epoch_loss, epoch_acc
    
    def evaluate(self, model, dataloader, criterion, device):
        """Evaluate the model."""
        model.eval()
        running_loss = 0.0
        all_preds = []
        all_labels = []
        
        with torch.no_grad():
            for images, labels in dataloader:
                images, labels = images.to(device), labels.to(device)
                
                outputs = model(images)
                loss = criterion(outputs, labels)
                
                running_loss += loss.item()
                _, predicted = outputs.max(1)
                
                all_preds.extend(predicted.cpu().numpy())
                all_labels.extend(labels.cpu().numpy())
        
        eval_loss = running_loss / len(dataloader)
        
        # Calculate metrics
        metrics = {
            'accuracy': accuracy_score(all_labels, all_preds),
            'precision': precision_score(all_labels, all_preds, average='weighted', zero_division=0),
            'recall': recall_score(all_labels, all_preds, average='weighted', zero_division=0),
            'f1': f1_score(all_labels, all_preds, average='weighted', zero_division=0)
        }
        
        return eval_loss, metrics
    
    def train(self, data_path: str, image_column: str, target_column: str,
              config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Main training method for Vision AutoML.
        
        Args:
            data_path: Path to the dataset CSV file containing image paths and labels
            image_column: Name of the column containing image paths
            target_column: Name of the target column
            config: Training configuration
        
        Returns:
            Dictionary containing training results
        """
        start_time = time.time()
        
        try:
            # Load metadata
            logger.info("Loading vision dataset", path=data_path)
            if data_path.endswith('.csv'):
                df = pd.read_csv(data_path)
            else:
                raise ValueError("Vision AutoML requires a CSV file with image paths")
            
            # Validate columns
            if image_column not in df.columns:
                raise ValueError(f"Image column '{image_column}' not found in dataset")
            if target_column not in df.columns:
                raise ValueError(f"Target column '{target_column}' not found in dataset")
            
            # Remove missing values
            df = df[[image_column, target_column]].dropna()
            
            # Create label mapping
            unique_labels = sorted(df[target_column].unique())
            self.label_map = {label: idx for idx, label in enumerate(unique_labels)}
            reverse_label_map = {idx: label for label, idx in self.label_map.items()}
            
            # Prepare data
            image_paths = df[image_column].tolist()
            labels = [self.label_map[label] for label in df[target_column].tolist()]
            
            logger.info("Dataset loaded", n_samples=len(image_paths), n_classes=len(self.label_map))
            
            # Split data
            test_size = config.get('test_size', 0.2) if config else 0.2
            paths_train, paths_test, labels_train, labels_test = train_test_split(
                image_paths, labels, test_size=test_size, random_state=42, stratify=labels
            )
            
            # Create datasets
            train_dataset = ImageDataset(paths_train, labels_train, self.train_transform)
            test_dataset = ImageDataset(paths_test, labels_test, self.test_transform)
            
            # Create dataloaders
            batch_size = config.get('batch_size', 32) if config else 32
            train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=2)
            test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False, num_workers=2)
            
            # Initialize model
            model_name = config.get('model_name', 'resnet50') if config else 'resnet50'
            self.model_name = model_name
            logger.info("Initializing model", model_name=model_name, device=self.device)
            
            model = self.load_pretrained_model(len(self.label_map), model_name)
            model = model.to(self.device)
            
            # Loss and optimizer
            criterion = nn.CrossEntropyLoss()
            learning_rate = config.get('learning_rate', 0.001) if config else 0.001
            optimizer = torch.optim.Adam(model.parameters(), lr=learning_rate)
            scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', patience=2)
            
            # Training loop
            epochs = config.get('epochs', 10) if config else 10
            best_f1 = 0.0
            best_model_state = None
            
            logger.info("Starting vision model training", epochs=epochs)
            
            for epoch in range(epochs):
                train_loss, train_acc = self.train_epoch(model, train_loader, criterion, optimizer, self.device)
                eval_loss, eval_metrics = self.evaluate(model, test_loader, criterion, self.device)
                
                scheduler.step(eval_loss)
                
                logger.info(f"Epoch {epoch+1}/{epochs}",
                          train_loss=train_loss,
                          train_acc=train_acc,
                          eval_loss=eval_loss,
                          eval_metrics=eval_metrics)
                
                # Save best model
                if eval_metrics['f1'] > best_f1:
                    best_f1 = eval_metrics['f1']
                    best_model_state = model.state_dict().copy()
            
            # Load best model
            model.load_state_dict(best_model_state)
            self.model = model
            
            # Final evaluation
            _, final_metrics = self.evaluate(model, test_loader, criterion, self.device)
            
            training_time = time.time() - start_time
            
            return {
                'status': 'completed',
                'task_type': 'image_classification',
                'model_name': model_name,
                'best_score': final_metrics['f1'],
                'metrics': final_metrics,
                'training_time': training_time,
                'dataset_info': {
                    'n_samples': len(image_paths),
                    'n_train': len(paths_train),
                    'n_test': len(paths_test),
                    'n_classes': len(self.label_map),
                    'label_mapping': self.label_map
                }
            }
            
        except Exception as e:
            logger.error("Vision training failed", error=str(e))
            return {
                'status': 'failed',
                'error_message': str(e),
                'training_time': time.time() - start_time
            }
    
    def save_model(self, model_path: str) -> bool:
        """Save the trained model."""
        try:
            if self.model is None:
                raise ValueError("No trained model to save")
            
            save_dir = Path(model_path)
            save_dir.mkdir(parents=True, exist_ok=True)
            
            # Save model state
            model_file = save_dir / "model.pth"
            torch.save(self.model.state_dict(), model_file)
            
            # Save metadata
            metadata = {
                'model_name': self.model_name,
                'label_map': self.label_map,
                'num_classes': len(self.label_map)
            }
            
            metadata_file = save_dir / "metadata.json"
            with open(metadata_file, 'w') as f:
                json.dump(metadata, f)
            
            logger.info("Vision model saved successfully", path=model_path)
            return True
            
        except Exception as e:
            logger.error("Failed to save vision model", error=str(e))
            return False
    
    def load_model(self, model_path: str) -> bool:
        """Load a saved model."""
        try:
            save_dir = Path(model_path)
            
            # Load metadata
            metadata_file = save_dir / "metadata.json"
            with open(metadata_file, 'r') as f:
                metadata = json.load(f)
            
            self.model_name = metadata['model_name']
            self.label_map = metadata['label_map']
            
            # Load model
            self.model = self.load_pretrained_model(metadata['num_classes'], self.model_name)
            model_file = save_dir / "model.pth"
            self.model.load_state_dict(torch.load(model_file, map_location=self.device))
            self.model = self.model.to(self.device)
            self.model.eval()
            
            logger.info("Vision model loaded successfully", path=model_path)
            return True
            
        except Exception as e:
            logger.error("Failed to load vision model", error=str(e))
            return False
    
    def predict(self, image_paths: List[str]) -> List[str]:
        """Make predictions on new images."""
        if self.model is None:
            raise ValueError("No trained model available")
        
        self.model.eval()
        reverse_label_map = {idx: label for label, idx in self.label_map.items()}
        
        predictions = []
        
        with torch.no_grad():
            for image_path in image_paths:
                # Load and transform image
                image = Image.open(image_path).convert('RGB')
                image = self.test_transform(image).unsqueeze(0).to(self.device)
                
                # Predict
                output = self.model(image)
                _, predicted = output.max(1)
                
                pred_label = reverse_label_map[predicted.item()]
                predictions.append(pred_label)
        
        return predictions
