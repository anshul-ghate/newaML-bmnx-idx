"""
Production-ready NLP AutoML Engine.
Supports text classification, sentiment analysis using transformers.
"""
import time
import json
from pathlib import Path
from typing import Dict, Any, Optional, List
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
import torch
from transformers import (
    AutoTokenizer, AutoModelForSequenceClassification,
    TrainingArguments, Trainer, EarlyStoppingCallback
)
from datasets import Dataset
import structlog

from app.config import settings

logger = structlog.get_logger()


class NLPAutoML:
    """
    Production-ready NLP AutoML Engine.
    Handles text classification and sentiment analysis using pre-trained transformers.
    """
    
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.label_map = None
        self.task_type = None
        self.model_name = "distilbert-base-uncased"
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        
    def prepare_dataset(self, texts: List[str], labels: List[Any]) -> Dataset:
        """Prepare dataset for training."""
        # Create label mapping
        unique_labels = sorted(list(set(labels)))
        self.label_map = {label: idx for idx, label in enumerate(unique_labels)}
        reverse_label_map = {idx: label for label, idx in self.label_map.items()}
        
        # Convert labels to integers
        label_ids = [self.label_map[label] for label in labels]
        
        # Create dataset
        data_dict = {
            'text': texts,
            'label': label_ids
        }
        
        dataset = Dataset.from_dict(data_dict)
        return dataset, reverse_label_map
    
    def tokenize_function(self, examples):
        """Tokenize text examples."""
        return self.tokenizer(
            examples['text'],
            padding='max_length',
            truncation=True,
            max_length=512
        )
    
    def compute_metrics(self, eval_pred):
        """Compute evaluation metrics."""
        logits, labels = eval_pred
        predictions = np.argmax(logits, axis=-1)
        
        return {
            'accuracy': accuracy_score(labels, predictions),
            'precision': precision_score(labels, predictions, average='weighted', zero_division=0),
            'recall': recall_score(labels, predictions, average='weighted', zero_division=0),
            'f1': f1_score(labels, predictions, average='weighted', zero_division=0)
        }
    
    def train(self, data_path: str, text_column: str, target_column: str,
              config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Main training method for NLP AutoML.
        
        Args:
            data_path: Path to the dataset file
            text_column: Name of the text column
            target_column: Name of the target column
            config: Training configuration
        
        Returns:
            Dictionary containing training results
        """
        start_time = time.time()
        
        try:
            # Load data
            logger.info("Loading NLP dataset", path=data_path)
            if data_path.endswith('.csv'):
                df = pd.read_csv(data_path)
            elif data_path.endswith(('.xlsx', '.xls')):
                df = pd.read_excel(data_path)
            elif data_path.endswith('.parquet'):
                df = pd.read_parquet(data_path)
            else:
                raise ValueError(f"Unsupported file format: {data_path}")
            
            # Validate columns
            if text_column not in df.columns:
                raise ValueError(f"Text column '{text_column}' not found in dataset")
            if target_column not in df.columns:
                raise ValueError(f"Target column '{target_column}' not found in dataset")
            
            # Remove missing values
            df = df[[text_column, target_column]].dropna()
            
            texts = df[text_column].astype(str).tolist()
            labels = df[target_column].tolist()
            
            logger.info("Dataset loaded", n_samples=len(texts), n_classes=len(set(labels)))
            
            # Split data
            test_size = config.get('test_size', 0.2) if config else 0.2
            texts_train, texts_test, labels_train, labels_test = train_test_split(
                texts, labels, test_size=test_size, random_state=42, stratify=labels
            )
            
            # Prepare datasets
            train_dataset, reverse_label_map = self.prepare_dataset(texts_train, labels_train)
            test_dataset, _ = self.prepare_dataset(texts_test, labels_test)
            
            # Initialize tokenizer and model
            logger.info("Initializing model", model_name=self.model_name, device=self.device)
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            self.model = AutoModelForSequenceClassification.from_pretrained(
                self.model_name,
                num_labels=len(self.label_map)
            )
            
            # Tokenize datasets
            train_dataset = train_dataset.map(self.tokenize_function, batched=True)
            test_dataset = test_dataset.map(self.tokenize_function, batched=True)
            
            # Set format for PyTorch
            train_dataset.set_format(type='torch', columns=['input_ids', 'attention_mask', 'label'])
            test_dataset.set_format(type='torch', columns=['input_ids', 'attention_mask', 'label'])
            
            # Training arguments
            output_dir = Path(settings.models_dir) / "nlp_training"
            output_dir.mkdir(parents=True, exist_ok=True)
            
            training_args = TrainingArguments(
                output_dir=str(output_dir),
                eval_strategy="epoch",
                save_strategy="epoch",
                learning_rate=config.get('learning_rate', 2e-5) if config else 2e-5,
                per_device_train_batch_size=config.get('batch_size', 16) if config else 16,
                per_device_eval_batch_size=config.get('batch_size', 16) if config else 16,
                num_train_epochs=config.get('epochs', 3) if config else 3,
                weight_decay=0.01,
                load_best_model_at_end=True,
                metric_for_best_model="f1",
                logging_steps=10,
                save_total_limit=2,
                push_to_hub=False,
                report_to="none"
            )
            
            # Initialize Trainer
            trainer = Trainer(
                model=self.model,
                args=training_args,
                train_dataset=train_dataset,
                eval_dataset=test_dataset,
                compute_metrics=self.compute_metrics,
                callbacks=[EarlyStoppingCallback(early_stopping_patience=2)]
            )
            
            # Train
            logger.info("Starting NLP model training")
            train_result = trainer.train()
            
            # Evaluate
            logger.info("Evaluating model")
            eval_result = trainer.evaluate()
            
            # Get predictions for detailed metrics
            predictions = trainer.predict(test_dataset)
            pred_labels = np.argmax(predictions.predictions, axis=-1)
            true_labels = labels_test
            
            # Convert to original labels
            pred_labels_original = [reverse_label_map[idx] for idx in pred_labels]
            
            # Generate classification report
            report = classification_report(true_labels, pred_labels_original, output_dict=True)
            
            training_time = time.time() - start_time
            
            return {
                'status': 'completed',
                'task_type': 'text_classification',
                'model_name': self.model_name,
                'best_score': eval_result.get('eval_f1', 0),
                'metrics': {
                    'accuracy': eval_result.get('eval_accuracy', 0),
                    'precision': eval_result.get('eval_precision', 0),
                    'recall': eval_result.get('eval_recall', 0),
                    'f1': eval_result.get('eval_f1', 0)
                },
                'classification_report': report,
                'training_time': training_time,
                'dataset_info': {
                    'n_samples': len(texts),
                    'n_train': len(texts_train),
                    'n_test': len(texts_test),
                    'n_classes': len(self.label_map),
                    'label_mapping': self.label_map
                }
            }
            
        except Exception as e:
            logger.error("NLP training failed", error=str(e))
            return {
                'status': 'failed',
                'error_message': str(e),
                'training_time': time.time() - start_time
            }
    
    def save_model(self, model_path: str) -> bool:
        """Save the trained model."""
        try:
            if self.model is None or self.tokenizer is None:
                raise ValueError("No trained model to save")
            
            save_dir = Path(model_path).parent
            save_dir.mkdir(parents=True, exist_ok=True)
            
            # Save model and tokenizer
            self.model.save_pretrained(model_path)
            self.tokenizer.save_pretrained(model_path)
            
            # Save label mapping
            label_map_path = Path(model_path) / "label_map.json"
            with open(label_map_path, 'w') as f:
                json.dump(self.label_map, f)
            
            logger.info("NLP model saved successfully", path=model_path)
            return True
            
        except Exception as e:
            logger.error("Failed to save NLP model", error=str(e))
            return False
    
    def load_model(self, model_path: str) -> bool:
        """Load a saved model."""
        try:
            self.model = AutoModelForSequenceClassification.from_pretrained(model_path)
            self.tokenizer = AutoTokenizer.from_pretrained(model_path)
            
            # Load label mapping
            label_map_path = Path(model_path) / "label_map.json"
            with open(label_map_path, 'r') as f:
                self.label_map = json.load(f)
            
            self.model.to(self.device)
            logger.info("NLP model loaded successfully", path=model_path)
            return True
            
        except Exception as e:
            logger.error("Failed to load NLP model", error=str(e))
            return False
    
    def predict(self, texts: List[str]) -> List[str]:
        """Make predictions on new texts."""
        if self.model is None or self.tokenizer is None:
            raise ValueError("No trained model available")
        
        self.model.eval()
        reverse_label_map = {idx: label for label, idx in self.label_map.items()}
        
        # Tokenize
        inputs = self.tokenizer(
            texts,
            padding=True,
            truncation=True,
            max_length=512,
            return_tensors="pt"
        )
        
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        # Predict
        with torch.no_grad():
            outputs = self.model(**inputs)
            predictions = torch.argmax(outputs.logits, dim=-1)
        
        # Convert to original labels
        pred_labels = [reverse_label_map[idx.item()] for idx in predictions]
        return pred_labels
    
    def predict_proba(self, texts: List[str]) -> np.ndarray:
        """Get prediction probabilities."""
        if self.model is None or self.tokenizer is None:
            raise ValueError("No trained model available")
        
        self.model.eval()
        
        # Tokenize
        inputs = self.tokenizer(
            texts,
            padding=True,
            truncation=True,
            max_length=512,
            return_tensors="pt"
        )
        
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        # Predict
        with torch.no_grad():
            outputs = self.model(**inputs)
            probs = torch.softmax(outputs.logits, dim=-1)
        
        return probs.cpu().numpy()
