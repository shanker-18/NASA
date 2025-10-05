import { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Upload, Zap, Target } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const Prediction = () => {
  const [manualData, setManualData] = useState({
    koi_period: '',
    koi_prad: '',
    koi_teq: '',
    koi_sma: '',
    koi_duration: '',
    koi_depth: '',
    koi_model_snr: ''
  })
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setManualData(prev => ({
      ...prev,
      [name]: value ? parseFloat(value) : ''
    }))
  }

  const handlePredict = async () => {
    // Filter out empty values
    const filteredData = Object.fromEntries(
      Object.entries(manualData).filter(([key, value]) => value !== '')
    )

    if (Object.keys(filteredData).length === 0) {
      toast.error('Please enter at least one parameter')
      return
    }

    setLoading(true)
    
    try {
      const response = await axios.post('/api/predict/manual', filteredData)
      setPrediction(response.data)
      toast.success('Prediction completed!')
    } catch (error) {
      console.error('Prediction failed:', error)
      toast.error('Prediction failed: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-400'
    if (confidence >= 0.6) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getPredictionColor = (prediction) => {
    switch (prediction) {
      case 'Confirmed Exoplanet': return 'text-green-400'
      case 'Planetary Candidate': return 'text-yellow-400'
      case 'False Positive': return 'text-red-400'
      default: return 'text-white'
    }
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold mb-4 neon-text">Make Prediction</h1>
        <p className="text-xl text-space-300">
          Enter exoplanet parameters to classify using trained AI models
        </p>
      </motion.div>

      {/* Manual Input Form */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-8"
      >
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Brain className="h-6 w-6 text-cosmic-blue" />
          Manual Parameter Entry
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Orbital Period (days)</label>
            <input
              type="number"
              name="koi_period"
              value={manualData.koi_period}
              onChange={handleInputChange}
              placeholder="e.g., 9.48"
              className="cosmic-input w-full"
              step="0.001"
            />
            <p className="text-xs text-space-400 mt-1">Time for one orbit around the star</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Planet Radius (Earth radii)</label>
            <input
              type="number"
              name="koi_prad"
              value={manualData.koi_prad}
              onChange={handleInputChange}
              placeholder="e.g., 2.26"
              className="cosmic-input w-full"
              step="0.01"
            />
            <p className="text-xs text-space-400 mt-1">Size compared to Earth</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Equilibrium Temperature (K)</label>
            <input
              type="number"
              name="koi_teq"
              value={manualData.koi_teq}
              onChange={handleInputChange}
              placeholder="e.g., 793"
              className="cosmic-input w-full"
              step="1"
            />
            <p className="text-xs text-space-400 mt-1">Expected surface temperature</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Semi-Major Axis (AU)</label>
            <input
              type="number"
              name="koi_sma"
              value={manualData.koi_sma}
              onChange={handleInputChange}
              placeholder="e.g., 0.0853"
              className="cosmic-input w-full"
              step="0.0001"
            />
            <p className="text-xs text-space-400 mt-1">Distance from star (AU)</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Transit Duration (hours)</label>
            <input
              type="number"
              name="koi_duration"
              value={manualData.koi_duration}
              onChange={handleInputChange}
              placeholder="e.g., 2.96"
              className="cosmic-input w-full"
              step="0.01"
            />
            <p className="text-xs text-space-400 mt-1">Time planet blocks starlight</p>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Transit Depth (ppm)</label>
            <input
              type="number"
              name="koi_depth"
              value={manualData.koi_depth}
              onChange={handleInputChange}
              placeholder="e.g., 615.8"
              className="cosmic-input w-full"
              step="0.1"
            />
            <p className="text-xs text-space-400 mt-1">Light blocked during transit</p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={handlePredict}
            disabled={loading}
            className={`cosmic-button-primary inline-flex items-center gap-2 ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>
                <div className="spinner h-5 w-5"></div>
                Predicting...
              </>
            ) : (
              <>
                <Target className="h-5 w-5" />
                Predict Classification
              </>
            )}
          </button>
        </div>
      </motion.div>

      {/* Prediction Results */}
      {prediction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8"
        >
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Zap className="h-6 w-6 text-cosmic-cyan" />
            Prediction Results
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-center">
              <div className="glow-box mb-4">
                <div className="glass-card p-6">
                  <h4 className="text-lg font-semibold mb-2">Classification</h4>
                  <div className={`text-3xl font-bold ${getPredictionColor(prediction.prediction)}`}>
                    {prediction.prediction}
                  </div>
                </div>
              </div>
              
              <div className="glass-card p-4">
                <h4 className="text-lg font-semibold mb-2">Confidence</h4>
                <div className={`text-2xl font-bold ${getConfidenceColor(prediction.confidence)}`}>
                  {(prediction.confidence * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Class Probabilities</h4>
              <div className="space-y-3">
                {Object.entries(prediction.probabilities).map(([className, probability]) => (
                  <div key={className} className="flex items-center justify-between">
                    <span className="font-medium">{className}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-space-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cosmic-blue to-cosmic-cyan transition-all duration-1000"
                          style={{ width: `${probability * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-mono w-12">{(probability * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {prediction.input_features && (
            <div className="mt-8">
              <h4 className="text-lg font-semibold mb-4">Input Parameters Used</h4>
              <div className="bg-space-800 bg-opacity-50 rounded-lg p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                  {Object.entries(prediction.input_features).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-space-400">{key}:</span>
                      <span className="font-mono">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}

export default Prediction