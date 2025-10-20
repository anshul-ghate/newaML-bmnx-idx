"""
Production-ready Tabular AutoML Engine.
Supports classification and regression with multiple algorithms and hyperparameter optimization.
"""
import time
import json
import pickle
import joblib
from pathlib import Path
from typing import Dict, Any, Tuple, Optional, List
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold, KFold
from sklearn.preprocessing import StandardScaler, LabelEncoder, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import optuna
import structlog

# ML Algorithms
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.ensemble import GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression, Ridge, Lasso
from sklearn.svm import SVC, SVR
from xgboost import XGBClassifier, XGBRegressor
from lightgbm import LGBMClassifier, LGBMRegressor
from catboost import CatBoostClassifier, CatBoostRegressor

from app.config import settings

logger = structlog.get_logger()


class TabularAutoML:
    """
    Production-ready Tabular AutoML Engine.
    Handles both classification and regression tasks with automated preprocessing,
    feature engineering, algorithm selection, and hyperparameter optimization.
    """
    
    def __init__(self):
        self.models = {}
        self.results = {}
        self.best_model = None
        self.best_score = None
        self.preprocessor = None
        self.target_encoder = None
        self.feature_names = None
        self.task_type = None
        
        # Algorithm configurations
        self.classification_algorithms = {
            'random_forest': RandomForestClassifier,
            'xgboost': XGBClassifier,
            'lightgbm': LGBMClassifier,
            'catboost': CatBoostClassifier,
            'logistic_regression': LogisticRegression,
            'gradient_boosting': GradientBoostingClassifier,
            'svm': SVC
        }
        
        self.regression_algorithms = {
            'random_forest': RandomForestRegressor,
            'xgboost': XGBRegressor,
            'lightgbm': LGBMRegressor,
            'catboost': CatBoostRegressor,
            'linear_regression': LinearRegression,
            'ridge': Ridge,
            'lasso': Lasso,
            'gradient_boosting': GradientBoostingRegressor,
            'svr': SVR
        }
    
    def detect_task_type(self, y: pd.Series) -> str:
        """Automatically detect if task is classification or regression."""
        if pd.api.types.is_numeric_dtype(y):
            unique_values = y.nunique()
            if unique_values <= 20 and (y % 1 == 0).all():  # Integer values with few unique
                return 'classification'
            else:
                return 'regression'
        else:
            return 'classification'
    
    def create_preprocessor(self, X: pd.DataFrame) -> ColumnTransformer:
        """Create preprocessing pipeline for features."""
        # Identify column types
        numeric_features = X.select_dtypes(include=['int64', 'float64']).columns.tolist()
        categorical_features = X.select_dtypes(include=['object', 'category']).columns.tolist()
        
        # Create transformers
        transformers = []
        
        if numeric_features:
            numeric_transformer = Pipeline([
                ('imputer', SimpleImputer(strategy='median')),
                ('scaler', StandardScaler())
            ])
            transformers.append(('num', numeric_transformer, numeric_features))
        
        if categorical_features:
            categorical_transformer = Pipeline([
                ('imputer', SimpleImputer(strategy='constant', fill_value='missing')),
                ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
            ])
            transformers.append(('cat', categorical_transformer, categorical_features))
        
        return ColumnTransformer(transformers=transformers, remainder='drop')
    
    def get_optimization_params(self, algorithm: str, task_type: str) -> Dict[str, Any]:
        """Get hyperparameter optimization space for each algorithm."""
        params = {
            'random_forest': {
                'model__n_estimators': ('int', 50, 500),
                'model__max_depth': ('int', 3, 20),
                'model__min_samples_split': ('int', 2, 20),
                'model__min_samples_leaf': ('int', 1, 10)
            },
            'xgboost': {
                'model__n_estimators': ('int', 50, 300),
                'model__max_depth': ('int', 3, 10),
                'model__learning_rate': ('float', 0.01, 0.3),
                'model__subsample': ('float', 0.6, 1.0),
                'model__colsample_bytree': ('float', 0.6, 1.0)
            },
            'lightgbm': {
                'model__n_estimators': ('int', 50, 300),
                'model__max_depth': ('int', 3, 10),
                'model__learning_rate': ('float', 0.01, 0.3),
                'model__subsample': ('float', 0.6, 1.0),
                'model__colsample_bytree': ('float', 0.6, 1.0)
            },
            'catboost': {
                'model__iterations': ('int', 50, 300),
                'model__depth': ('int', 3, 10),
                'model__learning_rate': ('float', 0.01, 0.3),
                'model__l2_leaf_reg': ('float', 1, 10)
            },
            'gradient_boosting': {
                'model__n_estimators': ('int', 50, 200),
                'model__max_depth': ('int', 3, 8),
                'model__learning_rate': ('float', 0.01, 0.2),
                'model__subsample': ('float', 0.6, 1.0)
            },
            'logistic_regression': {
                'model__C': ('float', 0.01, 100),
                'model__penalty': ('categorical', ['l1', 'l2', 'elasticnet'])
            },
            'svm': {
                'model__C': ('float', 0.1, 100),
                'model__kernel': ('categorical', ['rbf', 'linear', 'poly']),
                'model__gamma': ('categorical', ['scale', 'auto'])
            }
        }
        
        # Add regression-specific params
        if task_type == 'regression':
            params.update({
                'linear_regression': {},
                'ridge': {
                    'model__alpha': ('float', 0.01, 100)
                },
                'lasso': {
                    'model__alpha': ('float', 0.01, 100)
                },
                'svr': {
                    'model__C': ('float', 0.1, 100),
                    'model__kernel': ('categorical', ['rbf', 'linear', 'poly']),
                    'model__gamma': ('categorical', ['scale', 'auto'])
                }
            })
        
        return params.get(algorithm, {})
    
    def optimize_hyperparameters(self, X: np.ndarray, y: np.ndarray, 
                                algorithm: str, model_class, n_trials: int = 50) -> Tuple[Any, float]:
        """Optimize hyperparameters using Optuna."""
        
        def objective(trial):
            # Get parameter space
            param_space = self.get_optimization_params(algorithm, self.task_type)
            
            # Build parameters
            params = {}
            for param_name, param_config in param_space.items():
                if param_config[0] == 'int':
                    params[param_name] = trial.suggest_int(param_name, param_config[1], param_config[2])
                elif param_config[0] == 'float':
                    params[param_name] = trial.suggest_float(param_name, param_config[1], param_config[2])
                elif param_config[0] == 'categorical':
                    params[param_name] = trial.suggest_categorical(param_name, param_config[1])
            
            # Create pipeline
            pipeline = Pipeline([
                ('preprocessor', self.preprocessor),
                ('model', model_class(random_state=42, **{k.replace('model__', ''): v for k, v in params.items()}))
            ])
            
            # Cross-validation
            if self.task_type == 'classification':
                cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
                scoring = 'accuracy'
            else:
                cv = KFold(n_splits=5, shuffle=True, random_state=42)
                scoring = 'neg_mean_squared_error'
            
            scores = cross_val_score(pipeline, X, y, cv=cv, scoring=scoring, n_jobs=-1)
            return scores.mean()
        
        # Run optimization
        study = optuna.create_study(direction='maximize' if self.task_type == 'classification' else 'maximize')
        study.optimize(objective, n_trials=n_trials, show_progress_bar=False)
        
        # Get best parameters
        best_params = study.best_params
        best_params = {k.replace('model__', ''): v for k, v in best_params.items()}
        
        # Create best model
        best_model = Pipeline([
            ('preprocessor', self.preprocessor),
            ('model', model_class(random_state=42, **best_params))
        ])
        
        return best_model, study.best_value
    
    def evaluate_model(self, model, X_test: np.ndarray, y_test: np.ndarray) -> Dict[str, float]:
        """Evaluate model and return metrics."""
        y_pred = model.predict(X_test)
        
        if self.task_type == 'classification':
            metrics = {
                'accuracy': accuracy_score(y_test, y_pred),
                'precision': precision_score(y_test, y_pred, average='weighted', zero_division=0),
                'recall': recall_score(y_test, y_pred, average='weighted', zero_division=0),
                'f1': f1_score(y_test, y_pred, average='weighted', zero_division=0)
            }
            
            # Add AUC for binary classification
            if len(np.unique(y_test)) == 2:
                try:
                    y_proba = model.predict_proba(X_test)[:, 1]
                    metrics['auc'] = roc_auc_score(y_test, y_proba)
                except:
                    pass
        else:
            metrics = {
                'rmse': np.sqrt(mean_squared_error(y_test, y_pred)),
                'mae': mean_absolute_error(y_test, y_pred),
                'r2': r2_score(y_test, y_pred)
            }
        
        return metrics
    
    def train(self, data_path: str, target_column: str, 
              config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Main training method for tabular AutoML.
        
        Args:
            data_path: Path to the dataset file
            target_column: Name of the target column
            config: Training configuration
        
        Returns:
            Dictionary containing training results
        """
        start_time = time.time()
        
        try:
            # Load data
            logger.info("Loading dataset", path=data_path)
            if data_path.endswith('.csv'):
                df = pd.read_csv(data_path)
            elif data_path.endswith(('.xlsx', '.xls')):
                df = pd.read_excel(data_path)
            elif data_path.endswith('.parquet'):
                df = pd.read_parquet(data_path)
            else:
                raise ValueError(f"Unsupported file format: {data_path}")
            
            # Validate target column
            if target_column not in df.columns:
                raise ValueError(f"Target column '{target_column}' not found in dataset")
            
            # Prepare features and target
            X = df.drop(columns=[target_column])
            y = df[target_column]
            
            # Remove rows with missing target
            mask = ~y.isnull()
            X, y = X[mask], y[mask]
            
            # Detect task type
            self.task_type = self.detect_task_type(y)
            logger.info("Task type detected", task_type=self.task_type)
            
            # Encode target for classification
            if self.task_type == 'classification':
                self.target_encoder = LabelEncoder()
                y = self.target_encoder.fit_transform(y)
            
            # Split data
            test_size = config.get('test_size', 0.2) if config else 0.2
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=test_size, random_state=42,
                stratify=y if self.task_type == 'classification' else None
            )
            
            # Create preprocessor
            self.preprocessor = self.create_preprocessor(X_train)
            self.feature_names = X.columns.tolist()
            
            # Select algorithms
            algorithms = self.classification_algorithms if self.task_type == 'classification' else self.regression_algorithms
            
            # Filter algorithms if specified in config
            if config and 'algorithms' in config:
                algorithms = {k: v for k, v in algorithms.items() if k in config['algorithms']}
            
            logger.info("Starting model training", algorithms=list(algorithms.keys()))
            
            # Train models
            results = {}
            for name, model_class in algorithms.items():
                logger.info("Training model", algorithm=name)
                
                try:
                    # Optimize hyperparameters
                    n_trials = config.get('n_trials', 50) if config else 50
                    model, cv_score = self.optimize_hyperparameters(
                        X_train, y_train, name, model_class, n_trials=n_trials
                    )
                    
                    # Train on full training set
                    model.fit(X_train, y_train)
                    
                    # Evaluate
                    metrics = self.evaluate_model(model, X_test, y_test)
                    
                    results[name] = {
                        'model': model,
                        'cv_score': cv_score,
                        'test_metrics': metrics,
                        'hyperparameters': model.named_steps['model'].get_params()
                    }
                    
                    logger.info("Model trained successfully", 
                              algorithm=name, 
                              cv_score=cv_score, 
                              test_metrics=metrics)
                    
                except Exception as e:
                    logger.error("Failed to train model", algorithm=name, error=str(e))
                    continue
            
            # Select best model
            if results:
                metric_key = 'accuracy' if self.task_type == 'classification' else 'r2'
                best_algorithm = max(results.keys(), 
                                   key=lambda x: results[x]['test_metrics'].get(metric_key, -np.inf))
                
                self.best_model = results[best_algorithm]['model']
                self.best_score = results[best_algorithm]['test_metrics'].get(metric_key)
                self.results = results
                
                training_time = time.time() - start_time
                
                return {
                    'status': 'completed',
                    'task_type': self.task_type,
                    'best_algorithm': best_algorithm,
                    'best_score': self.best_score,
                    'all_results': {k: {
                        'cv_score': v['cv_score'],
                        'test_metrics': v['test_metrics'],
                        'hyperparameters': v['hyperparameters']
                    } for k, v in results.items()},
                    'training_time': training_time,
                    'dataset_info': {
                        'n_samples': len(df),
                        'n_features': len(X.columns),
                        'n_classes': len(np.unique(y)) if self.task_type == 'classification' else None
                    }
                }
            else:
                raise Exception("No models trained successfully")
                
        except Exception as e:
            logger.error("Training failed", error=str(e))
            return {
                'status': 'failed',
                'error_message': str(e),
                'training_time': time.time() - start_time
            }
    
    def save_model(self, model_path: str) -> bool:
        """Save the best model to disk."""
        try:
            if self.best_model is None:
                raise ValueError("No trained model to save")
            
            # Ensure directory exists
            Path(model_path).parent.mkdir(parents=True, exist_ok=True)
            
            # Save model and metadata
            model_data = {
                'model': self.best_model,
                'task_type': self.task_type,
                'feature_names': self.feature_names,
                'target_encoder': self.target_encoder,
                'results': self.results
            }
            
            joblib.dump(model_data, model_path)
            logger.info("Model saved successfully", path=model_path)
            return True
            
        except Exception as e:
            logger.error("Failed to save model", error=str(e))
            return False
    
    def load_model(self, model_path: str) -> bool:
        """Load a saved model."""
        try:
            model_data = joblib.load(model_path)
            self.best_model = model_data['model']
            self.task_type = model_data['task_type']
            self.feature_names = model_data['feature_names']
            self.target_encoder = model_data.get('target_encoder')
            self.results = model_data.get('results', {})
            
            logger.info("Model loaded successfully", path=model_path)
            return True
            
        except Exception as e:
            logger.error("Failed to load model", error=str(e))
            return False
    
    def predict(self, X: pd.DataFrame) -> np.ndarray:
        """Make predictions using the trained model."""
        if self.best_model is None:
            raise ValueError("No trained model available")
        
        predictions = self.best_model.predict(X)
        
        # Decode predictions for classification
        if self.task_type == 'classification' and self.target_encoder:
            predictions = self.target_encoder.inverse_transform(predictions)
        
        return predictions
    
    def predict_proba(self, X: pd.DataFrame) -> Optional[np.ndarray]:
        """Get prediction probabilities for classification tasks."""
        if self.task_type != 'classification' or self.best_model is None:
            return None
        
        try:
            return self.best_model.predict_proba(X)
        except:
            return None
    