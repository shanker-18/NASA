from contextlib import asynccontextmanager
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import json
import io
import os
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

from utils.preprocess import ExoplanetDataPreprocessor, load_and_preprocess_data
from utils.models import ExoplanetModelTrainer, train_exoplanet_models

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize application on startup"""
    logger.info("Starting ExoVision AI API...")
    
    # Initialize global variables
    global global_preprocessor, global_model, global_model_metadata, global_trainer
    global_preprocessor = None
    global_model = None
    global_model_metadata = None
    global_trainer = None
    
    # Try to load existing model if available
    try:
        model_path = 'model/exoplanet_model.pkl'
        preprocessor_path = 'model/preprocessor.pkl' 
        metadata_path = 'model/model_metadata.json'
        
        if all(os.path.exists(path) for path in [model_path, preprocessor_path, metadata_path]):
            # Load model and preprocessor
            global_model = joblib.load(model_path)
            global_preprocessor = joblib.load(preprocessor_path)
            
            # Load metadata
            with open(metadata_path, 'r') as f:
                global_model_metadata = json.load(f)
            
            logger.info("Existing model loaded successfully")
        else:
            logger.info("No existing model found")
    except Exception as e:
        logger.error(f"Failed to load existing model: {str(e)}")
    
    yield
    # Cleanup code can go here if needed

# Initialize FastAPI app
app = FastAPI(
    title="ExoVision AI - NASA Exoplanet Identifier",
    description="AI/ML system for identifying exoplanets from NASA's open datasets",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for storing trained models and processors
global_preprocessor: Optional[ExoplanetDataPreprocessor] = None
global_model = None
global_model_metadata = None
global_trainer: Optional[ExoplanetModelTrainer] = None

# Pydantic models for API requests/responses
class PredictionInput(BaseModel):
    features: Dict[str, float]
    
class PredictionBatch(BaseModel):
    data: List[Dict[str, float]]

class TrainingStatus(BaseModel):
    status: str
    message: str
    progress: Optional[float] = None

class ModelMetrics(BaseModel):
    accuracy: float
    f1_score: float
    roc_auc: float
    confusion_matrix: List[List[int]]
    feature_importance: Dict[str, float]
    class_names: List[str]

class ManualPredictionInput(BaseModel):
    koi_period: Optional[float] = None
    koi_prad: Optional[float] = None 
    koi_teq: Optional[float] = None
    koi_sma: Optional[float] = None
    koi_duration: Optional[float] = None
    koi_depth: Optional[float] = None
    koi_ror: Optional[float] = None
    koi_impact: Optional[float] = None
    koi_insol: Optional[float] = None
    koi_dor: Optional[float] = None
    koi_steff: Optional[float] = None
    koi_slogg: Optional[float] = None
    koi_srad: Optional[float] = None
    koi_smass: Optional[float] = None
    koi_smet: Optional[float] = None
    koi_kepmag: Optional[float] = None
    koi_model_snr: Optional[float] = None
    koi_max_mult_ev: Optional[float] = None
    koi_num_transits: Optional[float] = None
    koi_fpflag_nt: Optional[int] = 0
    koi_fpflag_ss: Optional[int] = 0  
    koi_fpflag_co: Optional[int] = 0
    koi_fpflag_ec: Optional[int] = 0
    koi_score: Optional[float] = None

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Welcome to ExoVision AI - NASA Exoplanet Identifier",
        "version": "1.0.0",
        "endpoints": {
            "train": "/train - Train models with uploaded dataset",
            "predict": "/predict - Make predictions on uploaded data", 
            "predict_manual": "/predict/manual - Make prediction with manual input",
            "metrics": "/metrics - Get model performance metrics",
            "report": "/report - Download PDF report",
            "status": "/status - Get training status"
        },
        "model_loaded": global_model is not None,
        "docs": "/docs"
    }

@app.post("/train")
async def train_model(file: UploadFile = File(...)):
    """
    Train exoplanet classification models with uploaded dataset
    """
    global global_preprocessor, global_model, global_model_metadata, global_trainer
    
    logger.info(f"Received training request with file: {file.filename}")
    
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Please upload a CSV file")
    
    try:
        # Read uploaded file
        content = await file.read()
        df = pd.read_csv(io.StringIO(content.decode('utf-8')), comment='#')
        
        logger.info(f"Dataset loaded: {df.shape}")
        
        # Preprocess data
        logger.info("Starting data preprocessing...")
        preprocessor = ExoplanetDataPreprocessor()
        X, y, feature_names = preprocessor.fit_transform(df)
        class_names = preprocessor.get_class_names()
        
        logger.info(f"Preprocessing complete: {X.shape}")
        
        # Train models
        logger.info("Starting model training...")
        trainer = ExoplanetModelTrainer()
        trainer.initialize_models()
        trainer.prepare_data(X, y, feature_names, class_names)
        trainer.train_models()
        
        # Save models and preprocessor
        model_path, metadata_path = trainer.save_models()
        preprocessor_path = 'model/preprocessor.pkl'
        os.makedirs('model', exist_ok=True)
        joblib.dump(preprocessor, preprocessor_path)
        
        # Generate PDF report
        report_path = 'report.pdf'
        trainer.generate_pdf_report(report_path)
        
        # Update global variables
        global_preprocessor = preprocessor
        global_model = trainer.best_model
        global_trainer = trainer
        
        # Load metadata
        with open(metadata_path, 'r') as f:
            global_model_metadata = json.load(f)
        
        # Get model performance
        model_scores = trainer.model_scores
        best_scores = model_scores[trainer.best_model_name]
        
        logger.info("Training completed successfully")
        
        return {
            "status": "success",
            "message": "Models trained successfully",
            "best_model": trainer.best_model_name,
            "performance": {
                "accuracy": float(best_scores['test_accuracy']),
                "f1_score": float(best_scores['f1_score']),
                "roc_auc": float(best_scores['roc_auc']),
                "cv_score": float(best_scores['cv_mean'])
            },
            "dataset_info": {
                "total_samples": int(len(df)),
                "features": len(feature_names),
                "classes": len(class_names),
                "class_distribution": {name: int(count) for name, count in 
                                    zip(class_names, np.bincount(y))}
            },
            "model_path": model_path,
            "report_available": True
        }
        
    except Exception as e:
        logger.error(f"Training error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")

@app.post("/predict")
async def predict_batch(file: UploadFile = File(...)):
    """
    Make predictions on uploaded CSV data
    """
    if global_model is None or global_preprocessor is None:
        raise HTTPException(status_code=400, detail="No trained model available. Please train a model first.")
    
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Please upload a CSV file")
    
    try:
        # Read uploaded file
        content = await file.read()
        df = pd.read_csv(io.StringIO(content.decode('utf-8')), comment='#')
        
        logger.info(f"Prediction data loaded: {df.shape}")
        
        # Preprocess data
        X_pred = global_preprocessor.transform(df)
        
        # Make predictions
        predictions = global_model.predict(X_pred)
        probabilities = global_model.predict_proba(X_pred)
        
        # Convert predictions to class names
        class_names = global_model_metadata['class_names']
        predicted_classes = [class_names[pred] for pred in predictions]
        
        # Create results
        results = []
        for i in range(len(predictions)):
            result = {
                "prediction": predicted_classes[i],
                "confidence": float(np.max(probabilities[i])),
                "probabilities": {
                    class_names[j]: float(probabilities[i][j]) 
                    for j in range(len(class_names))
                }
            }
            results.append(result)
        
        return {
            "status": "success",
            "message": f"Predictions completed for {len(results)} samples",
            "predictions": results,
            "summary": {
                "total_samples": len(results),
                "prediction_distribution": {
                    class_name: sum(1 for r in results if r["prediction"] == class_name)
                    for class_name in class_names
                },
                "average_confidence": float(np.mean([r["confidence"] for r in results]))
            }
        }
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/predict/manual")
async def predict_manual(input_data: ManualPredictionInput):
    """
    Make prediction with manually entered features
    """
    if global_model is None or global_preprocessor is None:
        raise HTTPException(status_code=400, detail="No trained model available. Please train a model first.")
    
    try:
        # Convert input to DataFrame
        input_dict = input_data.dict()
        # Remove None values and create DataFrame
        input_dict = {k: v for k, v in input_dict.items() if v is not None}
        
        if not input_dict:
            raise HTTPException(status_code=400, detail="No valid features provided")
        
        df = pd.DataFrame([input_dict])
        
        logger.info(f"Manual prediction for features: {list(input_dict.keys())}")
        
        # Preprocess data
        X_pred = global_preprocessor.transform(df)
        
        # Make prediction
        prediction = global_model.predict(X_pred)[0]
        probabilities = global_model.predict_proba(X_pred)[0]
        
        # Convert to class names
        class_names = global_model_metadata['class_names']
        predicted_class = class_names[prediction]
        
        # Get feature importance for the prediction
        feature_importance = None
        if global_trainer:
            feature_imp_df = global_trainer.get_feature_importance()
            if feature_imp_df is not None:
                feature_importance = feature_imp_df.head(10).to_dict('records')
        
        return {
            "status": "success",
            "prediction": predicted_class,
            "confidence": float(np.max(probabilities)),
            "probabilities": {
                class_names[i]: float(probabilities[i]) 
                for i in range(len(class_names))
            },
            "input_features": input_dict,
            "top_features": feature_importance
        }
        
    except Exception as e:
        logger.error(f"Manual prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/metrics")
async def get_model_metrics():
    """
    Get comprehensive model performance metrics
    """
    if global_model is None or global_trainer is None:
        raise HTTPException(status_code=400, detail="No trained model available")
    
    try:
        # Get model scores
        model_scores = global_trainer.model_scores
        
        # Get confusion matrices
        confusion_matrices = global_trainer.create_confusion_matrices()
        
        # Get feature importance
        feature_importance = global_trainer.get_feature_importance()
        feature_imp_dict = {}
        if feature_importance is not None:
            feature_imp_dict = dict(zip(feature_importance['feature'], feature_importance['importance']))
        
        # Get classification reports
        classification_reports = global_trainer.generate_classification_reports()
        
        return {
            "status": "success",
            "best_model": global_trainer.best_model_name,
            "model_performance": {
                name: {k: float(v) if isinstance(v, (np.integer, np.floating)) else v 
                      for k, v in scores.items() 
                      if k not in ['predictions', 'probabilities'] and 'error' not in scores}
                for name, scores in model_scores.items()
                if 'error' not in scores
            },
            "confusion_matrices": {
                name: cm.tolist() for name, cm in confusion_matrices.items()
            },
            "feature_importance": feature_imp_dict,
            "classification_reports": classification_reports,
            "class_names": global_model_metadata['class_names'],
            "feature_names": global_model_metadata['feature_names']
        }
        
    except Exception as e:
        logger.error(f"Metrics error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get metrics: {str(e)}")

@app.get("/visualizations")
async def get_visualizations():
    """
    Get model visualizations data
    """
    if global_trainer is None:
        raise HTTPException(status_code=400, detail="No trained model available")
    
    try:
        # Create visualizations
        visualizations = global_trainer.create_visualizations()
        
        # Convert plotly figures to JSON
        viz_json = {}
        for name, fig in visualizations.items():
            viz_json[name] = fig.to_json()
        
        return {
            "status": "success",
            "visualizations": viz_json
        }
        
    except Exception as e:
        logger.error(f"Visualizations error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create visualizations: {str(e)}")

@app.get("/report")
async def download_report():
    """
    Download PDF report
    """
    report_path = "report.pdf"
    
    if not os.path.exists(report_path):
        raise HTTPException(status_code=404, detail="Report not found. Please train a model first.")
    
    return FileResponse(
        report_path, 
        media_type="application/pdf",
        filename="ExoVision_AI_Report.pdf"
    )

@app.get("/status")
async def get_status():
    """
    Get current system status
    """
    return {
        "status": "active",
        "model_loaded": global_model is not None,
        "preprocessor_loaded": global_preprocessor is not None,
        "trainer_available": global_trainer is not None,
        "model_info": global_model_metadata if global_model_metadata else None,
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    """
    Health check endpoint
    """
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"status": "error", "message": exc.detail}
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unexpected error: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"status": "error", "message": "Internal server error"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001, log_level="info")
