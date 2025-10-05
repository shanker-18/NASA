import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Upload, 
  Brain, 
  BarChart3, 
  Zap, 
  Database, 
  Cpu, 
  Target,
  Sparkles,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const [systemStatus, setSystemStatus] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSystemStatus()
  }, [])

  const fetchSystemStatus = async () => {
    try {
      const response = await axios.get('/api/status')
      setSystemStatus(response.data)
    } catch (error) {
      console.error('Failed to fetch system status:', error)
      toast.error('Failed to connect to API server')
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      title: 'Upload Dataset',
      description: 'Train models with NASA exoplanet data',
      icon: Upload,
      path: '/upload',
      color: 'from-cosmic-purple to-cosmic-blue'
    },
    {
      title: 'Make Prediction',
      description: 'Classify exoplanets with trained models',
      icon: Brain,
      path: '/prediction',
      color: 'from-cosmic-blue to-cosmic-cyan'
    },
    {
      title: 'View Metrics',
      description: 'Analyze model performance',
      icon: BarChart3,
      path: '/metrics',
      color: 'from-cosmic-cyan to-cosmic-pink'
    }
  ]

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered Classification',
      description: 'Advanced machine learning algorithms trained on NASA data'
    },
    {
      icon: Database,
      title: 'Kepler Mission Data',
      description: 'Comprehensive dataset from NASA\'s planet-hunting missions'
    },
    {
      icon: Cpu,
      title: 'Multiple Models',
      description: 'Ensemble of Random Forest, XGBoost, and Neural Networks'
    },
    {
      icon: Target,
      title: 'High Accuracy',
      description: 'Precision-tuned models for reliable exoplanet detection'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="text-center py-12"
      >
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="inline-block mb-6"
        >
          <Sparkles className="h-16 w-16 text-cosmic-cyan mx-auto" />
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          <span className="neon-text">ExoVision AI</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-space-300 mb-8 max-w-4xl mx-auto leading-relaxed">
          Discover exoplanets in the cosmos using advanced AI and NASA's mission data. 
          Train models, make predictions, and explore the universe beyond our solar system.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0 }}
            className="px-4 py-2 bg-cosmic-purple bg-opacity-20 rounded-full text-cosmic-purple border border-cosmic-purple border-opacity-30"
          >
            NASA Data
          </motion.span>
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
            className="px-4 py-2 bg-cosmic-blue bg-opacity-20 rounded-full text-cosmic-blue border border-cosmic-blue border-opacity-30"
          >
            Machine Learning
          </motion.span>
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
            className="px-4 py-2 bg-cosmic-cyan bg-opacity-20 rounded-full text-cosmic-cyan border border-cosmic-cyan border-opacity-30"
          >
            Real-time Analysis
          </motion.span>
        </div>
      </motion.div>

      {/* System Status */}
      {systemStatus && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Cpu className="h-6 w-6 text-cosmic-blue" />
              System Status
            </h2>
            <div className="flex items-center gap-2">
              {systemStatus.model_loaded ? (
                <CheckCircle className="h-5 w-5 text-green-400" />
              ) : (
                <AlertCircle className="h-5 w-5 text-yellow-400" />
              )}
              <span className={systemStatus.model_loaded ? 'text-green-400' : 'text-yellow-400'}>
                {systemStatus.model_loaded ? 'Model Ready' : 'No Model Loaded'}
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-space-800 bg-opacity-50 rounded-lg p-4">
              <div className="text-sm text-space-400 mb-1">API Status</div>
              <div className="text-lg font-semibold text-green-400">Online</div>
            </div>
            <div className="bg-space-800 bg-opacity-50 rounded-lg p-4">
              <div className="text-sm text-space-400 mb-1">Models Available</div>
              <div className="text-lg font-semibold text-cosmic-blue">4 Algorithms</div>
            </div>
            <div className="bg-space-800 bg-opacity-50 rounded-lg p-4">
              <div className="text-sm text-space-400 mb-1">Dataset Support</div>
              <div className="text-lg font-semibold text-cosmic-cyan">Kepler/K2/TESS</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-bold text-center">Get Started</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="glow-box"
              >
                <Link
                  to={action.path}
                  className="block glass-card p-8 text-center group hover:shadow-cosmic transition-all duration-300"
                >
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                    className={`inline-block p-4 rounded-full bg-gradient-to-r ${action.color} mb-4`}
                  >
                    <Icon className="h-8 w-8 text-white" />
                  </motion.div>
                  
                  <h3 className="text-xl font-bold mb-2 group-hover:text-cosmic-cyan transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-space-400 group-hover:text-space-300 transition-colors">
                    {action.description}
                  </p>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </motion.div>

      {/* Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-bold text-center">Key Features</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="glass-card p-6 text-center group"
              >
                <Icon className="h-12 w-12 text-cosmic-blue mx-auto mb-4 group-hover:text-cosmic-cyan transition-colors" />
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-space-400">{feature.description}</p>
              </motion.div>
            )
          })}
        </div>
      </motion.div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="text-center py-12"
      >
        <div className="glass-card p-8 max-w-2xl mx-auto">
          <FileText className="h-12 w-12 text-cosmic-pink mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Ready to Explore?</h2>
          <p className="text-space-300 mb-6">
            Start by uploading NASA exoplanet data to train your first model, 
            or use our pre-configured system to make instant predictions.
          </p>
          <div className="space-x-4">
            <Link
              to="/upload"
              className="cosmic-button-primary inline-flex items-center gap-2"
            >
              <Upload className="h-5 w-5" />
              Upload Data
            </Link>
            <Link
              to="/prediction"
              className="cosmic-button-secondary inline-flex items-center gap-2"
            >
              <Brain className="h-5 w-5" />
              Make Prediction
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Dashboard