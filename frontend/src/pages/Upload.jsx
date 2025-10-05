import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, Loader } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const Upload = () => {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [training, setTraining] = useState(false)
  const [results, setResults] = useState(null)

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles[0]) {
      setFile(acceptedFiles[0])
      setResults(null)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false
  })

  const handleUploadAndTrain = async () => {
    if (!file) {
      toast.error('Please select a CSV file first')
      return
    }

    setUploading(true)
    setTraining(true)

    const formData = new FormData()
    formData.append('file', file)

    try {
      toast.loading('Training models... This may take several minutes', { duration: 10000 })
      
      const response = await axios.post('/api/train', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 300000 // 5 minutes timeout
      })

      setResults(response.data)
      toast.success('Model training completed successfully!')
      
    } catch (error) {
      console.error('Training failed:', error)
      toast.error('Training failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setUploading(false)
      setTraining(false)
    }
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold mb-4 neon-text">Upload Dataset</h1>
        <p className="text-xl text-space-300">
          Train ExoVision AI models with NASA exoplanet data
        </p>
      </motion.div>

      {/* File Upload */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-8"
      >
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''} ${file ? 'border-green-500' : ''}`}
        >
          <input {...getInputProps()} />
          <UploadIcon className="h-16 w-16 mx-auto mb-4 text-cosmic-blue" />
          
          {file ? (
            <div className="text-center">
              <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
              <p className="text-lg font-semibold text-green-400">File Selected</p>
              <p className="text-space-300">{file.name}</p>
              <p className="text-sm text-space-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          ) : isDragActive ? (
            <p className="text-lg text-cosmic-cyan">Drop the CSV file here...</p>
          ) : (
            <div className="text-center">
              <p className="text-lg mb-2">Drag & drop a CSV file here, or click to select</p>
              <p className="text-sm text-space-400">Supports NASA exoplanet datasets (Kepler, K2, TESS)</p>
            </div>
          )}
        </div>

        {file && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-center"
          >
            <button
              onClick={handleUploadAndTrain}
              disabled={uploading}
              className={`cosmic-button-primary inline-flex items-center gap-2 ${
                uploading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {uploading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  Training Models...
                </>
              ) : (
                <>
                  <UploadIcon className="h-5 w-5" />
                  Train Models
                </>
              )}
            </button>
          </motion.div>
        )}
      </motion.div>

      {/* Training Progress */}
      {training && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="text-center">
            <div className="spinner mx-auto mb-4"></div>
            <h3 className="text-xl font-bold mb-2">Training in Progress</h3>
            <p className="text-space-300">Training multiple ML models on your dataset...</p>
          </div>
        </motion.div>
      )}

      {/* Results */}
      {results && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-green-400" />
            Training Complete
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold mb-2">Best Model</h4>
              <p className="text-cosmic-cyan">{results.best_model?.replace('_', ' ').toUpperCase()}</p>
              
              <h4 className="font-bold mb-2 mt-4">Performance</h4>
              <div className="space-y-1">
                <div>Accuracy: <span className="text-green-400">{(results.performance?.accuracy * 100).toFixed(2)}%</span></div>
                <div>F1 Score: <span className="text-blue-400">{(results.performance?.f1_score * 100).toFixed(2)}%</span></div>
                <div>ROC AUC: <span className="text-purple-400">{(results.performance?.roc_auc * 100).toFixed(2)}%</span></div>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-2">Dataset Info</h4>
              <div className="space-y-1">
                <div>Total Samples: <span className="text-cosmic-cyan">{results.dataset_info?.total_samples}</span></div>
                <div>Features: <span className="text-cosmic-blue">{results.dataset_info?.features}</span></div>
                <div>Classes: <span className="text-cosmic-pink">{results.dataset_info?.classes}</span></div>
              </div>
              
              {results.dataset_info?.class_distribution && (
                <>
                  <h4 className="font-bold mb-2 mt-4">Class Distribution</h4>
                  <div className="space-y-1 text-sm">
                    {Object.entries(results.dataset_info.class_distribution).map(([className, count]) => (
                      <div key={className}>{className}: {count}</div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Upload