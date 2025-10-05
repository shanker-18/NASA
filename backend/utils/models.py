import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, accuracy_score, f1_score
import xgboost as xgb
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from matplotlib.backends.backend_pdf import PdfPages
import plotly.graph_objects as go
import plotly.express as px
from plotly.subplots import make_subplots
import shap
import logging
import json
from datetime import datetime

logger = logging.getLogger(__name__)

class ExoplanetModelTrainer:
    """
    Comprehensive ML model training and evaluation for exoplanet classification
    """
    
    def __init__(self):
        self.models = {}
        self.model_scores = {}
        self.best_model = None
        self.best_model_name = None
        self.X_train = None
        self.X_test = None
        self.y_train = None
        self.y_test = None
        self.feature_names = None
        self.class_names = None
        
    def initialize_models(self):
        """
        Initialize all ML models with optimized hyperparameters
        """
        logger.info("Initializing ML models...")
        
        self.models = {
            'logistic_regression': LogisticRegression(
                random_state=42,
                max_iter=1000,
                class_weight='balanced',
                C=1.0
            ),
            
            'random_forest': RandomForestClassifier(
                n_estimators=200,
                max_depth=15,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                class_weight='balanced',
                n_jobs=-1
            ),
            
            'xgboost': xgb.XGBClassifier(
                n_estimators=200,
                max_depth=6,
                learning_rate=0.1,
                subsample=0.8,
                colsample_bytree=0.8,
                random_state=42,
                eval_metric='mlogloss',
                use_label_encoder=False
            ),
            
            'neural_network': MLPClassifier(
                hidden_layer_sizes=(100, 50, 25),
                activation='relu',
                solver='adam',
                alpha=0.001,
                learning_rate='adaptive',
                max_iter=500,
                random_state=42,
                early_stopping=True,
                validation_fraction=0.1
            )
        }
        
        logger.info(f"Initialized {len(self.models)} models")
    
    def prepare_data(self, X, y, feature_names, class_names, test_size=0.2):
        """
        Prepare data for training and testing
        """
        logger.info("Preparing data for training...")
        
        self.feature_names = feature_names
        self.class_names = class_names
        
        # Split data
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )
        
        logger.info(f"Training set size: {self.X_train.shape[0]}")
        logger.info(f"Test set size: {self.X_test.shape[0]}")
        logger.info(f"Features: {len(self.feature_names)}")
        logger.info(f"Classes: {len(self.class_names)}")
        
    def train_models(self):
        """
        Train all models and evaluate performance
        """
        logger.info("Starting model training...")
        
        self.model_scores = {}
        
        for name, model in self.models.items():
            logger.info(f"Training {name}...")
            
            try:
                # Train model
                model.fit(self.X_train, self.y_train)
                
                # Make predictions
                y_train_pred = model.predict(self.X_train)
                y_test_pred = model.predict(self.X_test)
                y_test_proba = model.predict_proba(self.X_test)
                
                # Calculate metrics
                train_accuracy = accuracy_score(self.y_train, y_train_pred)
                test_accuracy = accuracy_score(self.y_test, y_test_pred)
                f1 = f1_score(self.y_test, y_test_pred, average='weighted')
                
                # ROC AUC for multi-class
                try:
                    roc_auc = roc_auc_score(self.y_test, y_test_proba, multi_class='ovr', average='weighted')
                except:
                    roc_auc = 0.0
                
                # Cross-validation score
                cv_scores = cross_val_score(model, self.X_train, self.y_train, cv=5, scoring='accuracy')
                
                # Store scores
                self.model_scores[name] = {
                    'train_accuracy': train_accuracy,
                    'test_accuracy': test_accuracy,
                    'f1_score': f1,
                    'roc_auc': roc_auc,
                    'cv_mean': cv_scores.mean(),
                    'cv_std': cv_scores.std(),
                    'predictions': y_test_pred,
                    'probabilities': y_test_proba
                }
                
                logger.info(f"{name} - Accuracy: {test_accuracy:.4f}, F1: {f1:.4f}, ROC-AUC: {roc_auc:.4f}")
                
            except Exception as e:
                logger.error(f"Error training {name}: {str(e)}")
                self.model_scores[name] = {'error': str(e)}
        
        # Select best model based on test accuracy
        best_score = 0
        for name, scores in self.model_scores.items():
            if 'error' not in scores and scores['test_accuracy'] > best_score:
                best_score = scores['test_accuracy']
                self.best_model_name = name
                self.best_model = self.models[name]
        
        logger.info(f"Best model: {self.best_model_name} (Accuracy: {best_score:.4f})")
        
    def generate_classification_reports(self):
        """
        Generate detailed classification reports for all models
        """
        reports = {}
        
        for name, model in self.models.items():
            if name in self.model_scores and 'error' not in self.model_scores[name]:
                y_pred = self.model_scores[name]['predictions']
                report = classification_report(
                    self.y_test, y_pred, 
                    target_names=self.class_names,
                    output_dict=True
                )
                reports[name] = report
        
        return reports
    
    def get_feature_importance(self, model_name=None):
        """
        Get feature importance for tree-based models
        """
        if model_name is None:
            model_name = self.best_model_name
        
        model = self.models[model_name]
        
        if hasattr(model, 'feature_importances_'):
            # Tree-based models
            importance_scores = model.feature_importances_
        elif hasattr(model, 'coef_'):
            # Linear models
            importance_scores = np.abs(model.coef_[0]) if len(model.coef_) == 1 else np.mean(np.abs(model.coef_), axis=0)
        else:
            logger.warning(f"Feature importance not available for {model_name}")
            return None
        
        # Create feature importance dataframe
        feature_importance_df = pd.DataFrame({
            'feature': self.feature_names,
            'importance': importance_scores
        }).sort_values('importance', ascending=False)
        
        return feature_importance_df
    
    def create_confusion_matrices(self):
        """
        Create confusion matrices for all models
        """
        confusion_matrices = {}
        
        for name, scores in self.model_scores.items():
            if 'error' not in scores:
                cm = confusion_matrix(self.y_test, scores['predictions'])
                confusion_matrices[name] = cm
        
        return confusion_matrices
    
    def create_visualizations(self):
        """
        Create comprehensive visualizations
        """
        logger.info("Creating visualizations...")
        
        visualizations = {}
        
        # 1. Model Comparison Chart
        model_names = []
        accuracies = []
        f1_scores = []
        
        for name, scores in self.model_scores.items():
            if 'error' not in scores:
                model_names.append(name.replace('_', ' ').title())
                accuracies.append(scores['test_accuracy'])
                f1_scores.append(scores['f1_score'])
        
        # Create comparison chart
        fig_comparison = go.Figure()
        fig_comparison.add_trace(go.Bar(
            name='Accuracy',
            x=model_names,
            y=accuracies,
            marker_color='skyblue'
        ))
        fig_comparison.add_trace(go.Bar(
            name='F1 Score',
            x=model_names,
            y=f1_scores,
            marker_color='lightcoral'
        ))
        
        fig_comparison.update_layout(
            title='Model Performance Comparison',
            xaxis_title='Models',
            yaxis_title='Score',
            barmode='group',
            template='plotly_dark'
        )
        
        visualizations['model_comparison'] = fig_comparison
        
        # 2. Feature Importance for Best Model
        feature_importance = self.get_feature_importance()
        if feature_importance is not None:
            top_features = feature_importance.head(15)
            
            fig_importance = go.Figure(go.Bar(
                x=top_features['importance'],
                y=top_features['feature'],
                orientation='h',
                marker_color='lightgreen'
            ))
            
            fig_importance.update_layout(
                title=f'Top 15 Feature Importance ({self.best_model_name.replace("_", " ").title()})',
                xaxis_title='Importance',
                yaxis_title='Features',
                template='plotly_dark',
                height=600
            )
            
            visualizations['feature_importance'] = fig_importance
        
        # 3. Confusion Matrix for Best Model
        if self.best_model_name in self.model_scores:
            cm = confusion_matrix(self.y_test, self.model_scores[self.best_model_name]['predictions'])
            
            fig_cm = go.Figure(data=go.Heatmap(
                z=cm,
                x=self.class_names,
                y=self.class_names,
                colorscale='Blues',
                text=cm,
                texttemplate="%{text}",
                textfont={"size": 16}
            ))
            
            fig_cm.update_layout(
                title=f'Confusion Matrix ({self.best_model_name.replace("_", " ").title()})',
                xaxis_title='Predicted',
                yaxis_title='Actual',
                template='plotly_dark'
            )
            
            visualizations['confusion_matrix'] = fig_cm
        
        return visualizations
    
    def save_models(self, model_dir='model/'):
        """
        Save trained models and metadata
        """
        logger.info("Saving models...")
        
        import os
        os.makedirs(model_dir, exist_ok=True)
        
        # Save best model
        if self.best_model:
            model_path = os.path.join(model_dir, 'exoplanet_model.pkl')
            joblib.dump(self.best_model, model_path)
            logger.info(f"Best model saved to {model_path}")
        
        # Save all models
        for name, model in self.models.items():
            if name in self.model_scores and 'error' not in self.model_scores[name]:
                model_path = os.path.join(model_dir, f'{name}_model.pkl')
                joblib.dump(model, model_path)
        
        # Save metadata
        metadata = {
            'best_model': self.best_model_name,
            'feature_names': self.feature_names,
            'class_names': self.class_names,
            'model_scores': {k: {key: float(val) if isinstance(val, (np.integer, np.floating)) else val 
                               for key, val in v.items() if key not in ['predictions', 'probabilities']}
                           for k, v in self.model_scores.items() if 'error' not in v},
            'training_date': datetime.now().isoformat()
        }
        
        metadata_path = os.path.join(model_dir, 'model_metadata.json')
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)
        
        logger.info(f"Metadata saved to {metadata_path}")
        
        return model_path, metadata_path
    
    def generate_pdf_report(self, output_path='report.pdf'):
        """
        Generate comprehensive PDF report
        """
        logger.info(f"Generating PDF report: {output_path}")
        
        # Create matplotlib figures
        plt.style.use('dark_background')
        
        with PdfPages(output_path) as pdf:
            # Title page
            fig, ax = plt.subplots(figsize=(12, 8))
            ax.text(0.5, 0.7, 'ExoVision AI', fontsize=48, ha='center', va='center', 
                   color='white', weight='bold')
            ax.text(0.5, 0.5, 'NASA Exoplanet Classification Report', fontsize=24, 
                   ha='center', va='center', color='lightblue')
            ax.text(0.5, 0.3, f'Generated: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}', 
                   fontsize=16, ha='center', va='center', color='gray')
            ax.set_xlim(0, 1)
            ax.set_ylim(0, 1)
            ax.axis('off')
            ax.set_facecolor('black')
            pdf.savefig(fig, facecolor='black')
            plt.close()
            
            # Model comparison
            fig, ax = plt.subplots(figsize=(12, 8))
            model_names = []
            accuracies = []
            f1_scores = []
            
            for name, scores in self.model_scores.items():
                if 'error' not in scores:
                    model_names.append(name.replace('_', ' ').title())
                    accuracies.append(scores['test_accuracy'])
                    f1_scores.append(scores['f1_score'])
            
            x = np.arange(len(model_names))
            width = 0.35
            
            bars1 = ax.bar(x - width/2, accuracies, width, label='Accuracy', color='skyblue')
            bars2 = ax.bar(x + width/2, f1_scores, width, label='F1 Score', color='lightcoral')
            
            ax.set_xlabel('Models', color='white')
            ax.set_ylabel('Score', color='white')
            ax.set_title('Model Performance Comparison', color='white', fontsize=16, weight='bold')
            ax.set_xticks(x)
            ax.set_xticklabels(model_names, color='white')
            ax.legend()
            ax.set_facecolor('black')
            
            # Add value labels on bars
            for bar in bars1:
                height = bar.get_height()
                ax.text(bar.get_x() + bar.get_width()/2., height + 0.01,
                       f'{height:.3f}', ha='center', va='bottom', color='white')
            
            for bar in bars2:
                height = bar.get_height()
                ax.text(bar.get_x() + bar.get_width()/2., height + 0.01,
                       f'{height:.3f}', ha='center', va='bottom', color='white')
            
            plt.tight_layout()
            pdf.savefig(fig, facecolor='black')
            plt.close()
            
            # Feature importance
            feature_importance = self.get_feature_importance()
            if feature_importance is not None:
                fig, ax = plt.subplots(figsize=(12, 10))
                top_features = feature_importance.head(15)
                
                bars = ax.barh(range(len(top_features)), top_features['importance'], 
                              color='lightgreen')
                ax.set_yticks(range(len(top_features)))
                ax.set_yticklabels(top_features['feature'], color='white')
                ax.set_xlabel('Importance', color='white')
                ax.set_title(f'Top 15 Feature Importance ({self.best_model_name.replace("_", " ").title()})',
                           color='white', fontsize=16, weight='bold')
                ax.set_facecolor('black')
                
                # Add value labels
                for i, bar in enumerate(bars):
                    width = bar.get_width()
                    ax.text(width + 0.001, bar.get_y() + bar.get_height()/2,
                           f'{width:.3f}', ha='left', va='center', color='white')
                
                plt.tight_layout()
                pdf.savefig(fig, facecolor='black')
                plt.close()
            
            # Confusion matrix
            if self.best_model_name in self.model_scores:
                fig, ax = plt.subplots(figsize=(10, 8))
                cm = confusion_matrix(self.y_test, self.model_scores[self.best_model_name]['predictions'])
                
                sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                           xticklabels=self.class_names, yticklabels=self.class_names,
                           ax=ax, cbar_kws={'label': 'Count'})
                
                ax.set_xlabel('Predicted', color='white')
                ax.set_ylabel('Actual', color='white')
                ax.set_title(f'Confusion Matrix ({self.best_model_name.replace("_", " ").title()})',
                           color='white', fontsize=16, weight='bold')
                ax.set_facecolor('black')
                
                plt.tight_layout()
                pdf.savefig(fig, facecolor='black')
                plt.close()
        
        logger.info(f"PDF report saved: {output_path}")
        return output_path

def train_exoplanet_models(X, y, feature_names, class_names):
    """
    Convenience function to train all models
    """
    trainer = ExoplanetModelTrainer()
    trainer.initialize_models()
    trainer.prepare_data(X, y, feature_names, class_names)
    trainer.train_models()
    
    return trainer

if __name__ == "__main__":
    # This would be called with preprocessed data
    pass