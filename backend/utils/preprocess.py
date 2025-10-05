import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.decomposition import PCA
from sklearn.impute import SimpleImputer
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ExoplanetDataPreprocessor:
    """
    Comprehensive data preprocessing pipeline for NASA Exoplanet data
    """
    
    def __init__(self):
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_selector = SelectKBest(score_func=f_classif, k=30)
        self.pca = PCA(n_components=0.95)  # Keep 95% variance
        self.imputer = SimpleImputer(strategy='median')
        self.selected_features = None
        self.feature_importance = None
        
    def clean_target_variable(self, df):
        """
        Clean and encode target variable (koi_disposition)
        """
        logger.info("Cleaning target variable...")
        
        # Map target classes to standardized labels
        disposition_mapping = {
            'CONFIRMED': 'Confirmed Exoplanet',
            'CANDIDATE': 'Planetary Candidate', 
            'FALSE POSITIVE': 'False Positive'
        }
        
        # Filter out rows with missing disposition
        df = df.dropna(subset=['koi_disposition'])
        
        # Apply mapping
        df['koi_disposition_clean'] = df['koi_disposition'].map(disposition_mapping)
        
        # Remove unmapped values
        df = df.dropna(subset=['koi_disposition_clean'])
        
        logger.info(f"Target distribution: {df['koi_disposition_clean'].value_counts().to_dict()}")
        
        return df
    
    def select_features(self, df):
        """
        Select relevant features for exoplanet classification
        """
        logger.info("Selecting relevant features...")
        
        # Key exoplanet features based on domain knowledge
        key_features = [
            # Orbital characteristics
            'koi_period', 'koi_sma', 'koi_eccen', 'koi_incl',
            
            # Transit characteristics  
            'koi_duration', 'koi_depth', 'koi_ror', 'koi_impact',
            
            # Planet properties
            'koi_prad', 'koi_teq', 'koi_insol', 'koi_dor',
            
            # Stellar properties
            'koi_steff', 'koi_slogg', 'koi_srad', 'koi_smass',
            'koi_smet', 'koi_kepmag',
            
            # Signal properties
            'koi_model_snr', 'koi_max_mult_ev', 'koi_num_transits',
            
            # Flags (important for false positive detection)
            'koi_fpflag_nt', 'koi_fpflag_ss', 'koi_fpflag_co', 'koi_fpflag_ec',
            
            # Score
            'koi_score'
        ]
        
        # Keep only available features
        available_features = [f for f in key_features if f in df.columns]
        logger.info(f"Selected {len(available_features)} features: {available_features}")
        
        self.selected_features = available_features
        return df[available_features + ['koi_disposition_clean']]
    
    def handle_missing_values(self, df):
        """
        Handle missing values using domain-appropriate strategies
        """
        logger.info("Handling missing values...")
        
        # Separate features and target
        features = df.drop('koi_disposition_clean', axis=1)
        target = df['koi_disposition_clean']
        
        # Store original column names
        feature_names = features.columns.tolist()
        
        # Handle missing values
        features_imputed = self.imputer.fit_transform(features)
        
        # Convert back to DataFrame
        features_df = pd.DataFrame(features_imputed, columns=feature_names, index=features.index)
        
        logger.info(f"Missing values handled for {len(feature_names)} features")
        
        return features_df, target
    
    def engineer_features(self, features_df):
        """
        Create additional engineered features
        """
        logger.info("Engineering additional features...")
        
        # Create derived features
        if 'koi_period' in features_df.columns and 'koi_sma' in features_df.columns:
            # Kepler's third law ratio (should be constant for valid planets)
            features_df['kepler_ratio'] = features_df['koi_period']**2 / features_df['koi_sma']**3
        
        if 'koi_prad' in features_df.columns:
            # Planet size categories
            features_df['planet_size_category'] = pd.cut(
                features_df['koi_prad'], 
                bins=[0, 1.25, 2.0, 4.0, float('inf')], 
                labels=[0, 1, 2, 3]  # Earth-like, Super-Earth, Sub-Neptune, Giant
            ).astype(float)
        
        if 'koi_teq' in features_df.columns:
            # Habitable zone indicator (roughly 200-400K)
            features_df['habitable_zone'] = ((features_df['koi_teq'] >= 200) & 
                                           (features_df['koi_teq'] <= 400)).astype(int)
        
        if 'koi_model_snr' in features_df.columns:
            # Signal strength categories
            features_df['signal_strength'] = pd.cut(
                features_df['koi_model_snr'],
                bins=[0, 10, 50, 100, float('inf')],
                labels=[0, 1, 2, 3]  # Weak, Moderate, Strong, Very Strong
            ).astype(float)
        
        logger.info(f"Created {features_df.shape[1] - len(self.selected_features)} engineered features")
        
        return features_df
    
    def scale_features(self, features_df):
        """
        Scale features using StandardScaler
        """
        logger.info("Scaling features...")
        
        # Store column names
        feature_names = features_df.columns.tolist()
        
        # Scale features
        features_scaled = self.scaler.fit_transform(features_df)
        
        # Convert back to DataFrame
        features_df = pd.DataFrame(features_scaled, columns=feature_names, index=features_df.index)
        
        return features_df
    
    def encode_target(self, target):
        """
        Encode target variable to numeric labels
        """
        logger.info("Encoding target variable...")
        
        target_encoded = self.label_encoder.fit_transform(target)
        
        logger.info(f"Target classes: {dict(zip(self.label_encoder.classes_, range(len(self.label_encoder.classes_))))}")
        
        return target_encoded
    
    def feature_selection(self, features_df, target_encoded):
        """
        Perform feature selection using statistical tests
        """
        logger.info("Performing feature selection...")
        
        # Select k best features
        features_selected = self.feature_selector.fit_transform(features_df, target_encoded)
        
        # Get selected feature names
        selected_indices = self.feature_selector.get_support()
        selected_feature_names = [name for name, selected in zip(features_df.columns, selected_indices) if selected]
        
        logger.info(f"Selected {len(selected_feature_names)} features: {selected_feature_names}")
        
        # Store feature importance scores
        self.feature_importance = dict(zip(
            selected_feature_names,
            self.feature_selector.scores_[selected_indices]
        ))
        
        return features_selected, selected_feature_names
    
    def fit_transform(self, df):
        """
        Complete preprocessing pipeline
        """
        logger.info("Starting preprocessing pipeline...")
        
        # Clean target variable
        df_clean = self.clean_target_variable(df)
        
        # Select features
        df_features = self.select_features(df_clean)
        
        # Handle missing values
        features_df, target = self.handle_missing_values(df_features)
        
        # Engineer features
        features_df = self.engineer_features(features_df)
        
        # Scale features
        features_df = self.scale_features(features_df)
        
        # Encode target
        target_encoded = self.encode_target(target)
        
        # Feature selection
        features_final, feature_names = self.feature_selection(features_df, target_encoded)
        
        logger.info(f"Preprocessing complete. Final shape: {features_final.shape}")
        
        return features_final, target_encoded, feature_names
    
    def transform(self, df):
        """
        Transform new data using fitted preprocessors
        """
        logger.info("Transforming new data...")
        
        # Clean target if present
        if 'koi_disposition' in df.columns:
            df_clean = self.clean_target_variable(df)
            target_available = True
        else:
            df_clean = df
            target_available = False
        
        # Select features
        available_features = [f for f in self.selected_features if f in df_clean.columns]
        features_df = df_clean[available_features]
        
        # Handle missing values
        features_imputed = self.imputer.transform(features_df)
        features_df = pd.DataFrame(features_imputed, columns=available_features, index=features_df.index)
        
        # Engineer features (recreate same engineered features)
        features_df = self.engineer_features(features_df)
        
        # Scale features
        features_scaled = self.scaler.transform(features_df)
        features_df = pd.DataFrame(features_scaled, columns=features_df.columns, index=features_df.index)
        
        # Select same features
        features_final = self.feature_selector.transform(features_df)
        
        if target_available:
            target = df_clean['koi_disposition_clean']
            target_encoded = self.label_encoder.transform(target)
            return features_final, target_encoded
        else:
            return features_final
    
    def get_feature_names(self):
        """
        Get names of selected features
        """
        if hasattr(self.feature_selector, 'get_support'):
            selected_indices = self.feature_selector.get_support()
            return [name for name, selected in zip(self.selected_features, selected_indices) if selected]
        return self.selected_features
    
    def get_class_names(self):
        """
        Get target class names
        """
        return self.label_encoder.classes_.tolist()

def load_and_preprocess_data(file_path):
    """
    Convenience function to load and preprocess NASA exoplanet data
    """
    logger.info(f"Loading data from {file_path}")
    
    # Load data, skipping comment lines
    df = pd.read_csv(file_path, comment='#')
    
    logger.info(f"Loaded dataset with shape: {df.shape}")
    
    # Initialize preprocessor
    preprocessor = ExoplanetDataPreprocessor()
    
    # Fit and transform data
    X, y, feature_names = preprocessor.fit_transform(df)
    
    return X, y, feature_names, preprocessor

if __name__ == "__main__":
    # Test preprocessing pipeline
    file_path = "../../cumulative_2025.10.03_21.13.31.csv"
    X, y, feature_names, preprocessor = load_and_preprocess_data(file_path)
    
    print(f"Processed data shape: {X.shape}")
    print(f"Target distribution: {np.bincount(y)}")
    print(f"Selected features: {feature_names}")