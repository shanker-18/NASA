import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Target, Brain, Download } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import Plot from 'react-plotly.js'

const Metrics = () => {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [visualizations, setVisualizations] = useState(null)

  useEffect(() => {
    fetchMetrics()
    fetchVisualizations()
  }, [])

  const fetchMetrics = async () => {
    try {
      const response = await axios.get('/api/metrics')
      setMetrics(response.data)
    } catch (error) {
      console.error('Failed to fetch metrics:', error)
      toast.error('Failed to load model metrics')
    } finally {
      setLoading(false)
    }
  }

  const fetchVisualizations = async () => {
    try {
      const response = await axios.get('/api/visualizations')
      setVisualizations(response.data.visualizations)
    } catch (error) {
      console.error('Failed to fetch visualizations:', error)
    }
  }

  const downloadReport = async () => {
    try {
      const response = await axios.get('/api/report', {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'ExoVision_AI_Report.pdf')
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Report downloaded successfully!')
    } catch (error) {
      toast.error('Failed to download report')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="text-center py-12">
        <Brain className="h-16 w-16 text-space-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Model Available</h2>
        <p className="text-space-300">Please train a model first to view metrics</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold mb-4 neon-text">Model Metrics</h1>
        <p className="text-xl text-space-300">
          Performance analysis and model comparison
        </p>
      </motion.div>

      {/* Best Model Summary */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-cosmic-cyan" />
            Best Model: {metrics.best_model?.replace('_', ' ').toUpperCase()}
          </h2>
          <button
            onClick={downloadReport}
            className="cosmic-button-secondary inline-flex items-center gap-2"
          >
            <Download className="h-5 w-5" />
            Download Report
          </button>
        </div>

        {metrics.model_performance && metrics.model_performance[metrics.best_model] && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">
                {(metrics.model_performance[metrics.best_model].test_accuracy * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-space-400">Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">
                {(metrics.model_performance[metrics.best_model].f1_score * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-space-400">F1 Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">
                {(metrics.model_performance[metrics.best_model].roc_auc * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-space-400">ROC AUC</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400">
                {(metrics.model_performance[metrics.best_model].cv_mean * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-space-400">CV Score</div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Model Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-8"
      >
        <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-cosmic-blue" />
          Model Comparison
        </h3>

        {metrics.model_performance && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(metrics.model_performance).map(([modelName, performance]) => (
              <div key={modelName} className="bg-space-800 bg-opacity-50 rounded-lg p-4">
                <h4 className="font-bold mb-3 capitalize">
                  {modelName.replace('_', ' ')}
                  {modelName === metrics.best_model && (
                    <span className="ml-2 px-2 py-1 text-xs bg-green-500 bg-opacity-20 text-green-400 rounded">
                      BEST
                    </span>
                  )}
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Accuracy:</span>
                    <span className="font-mono text-green-400">
                      {(performance.test_accuracy * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>F1 Score:</span>
                    <span className="font-mono text-blue-400">
                      {(performance.f1_score * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ROC AUC:</span>
                    <span className="font-mono text-purple-400">
                      {(performance.roc_auc * 100).toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Visualizations */}
      {visualizations && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-8"
        >
          {/* Model Comparison Chart */}
          {visualizations.model_comparison && (
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Performance Comparison</h3>
              <div className="chart-container">
                <Plot
                  data={JSON.parse(visualizations.model_comparison).data}
                  layout={{
                    ...JSON.parse(visualizations.model_comparison).layout,
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    plot_bgcolor: 'rgba(0,0,0,0)',
                    font: { color: '#ffffff' }
                  }}
                  config={{ responsive: true, displayModeBar: true }}
                  style={{ width: '100%', height: '400px' }}
                />
              </div>
            </div>
          )}

          {/* Feature Importance */}
          {visualizations.feature_importance && (
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Feature Importance</h3>
              <div className="chart-container">
                <Plot
                  data={JSON.parse(visualizations.feature_importance).data}
                  layout={{
                    ...JSON.parse(visualizations.feature_importance).layout,
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    plot_bgcolor: 'rgba(0,0,0,0)',
                    font: { color: '#ffffff' }
                  }}
                  config={{ responsive: true, displayModeBar: true }}
                  style={{ width: '100%', height: '600px' }}
                />
              </div>
            </div>
          )}

          {/* Confusion Matrix */}
          {visualizations.confusion_matrix && (
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4">Confusion Matrix</h3>
              <div className="chart-container">
                <Plot
                  data={JSON.parse(visualizations.confusion_matrix).data}
                  layout={{
                    ...JSON.parse(visualizations.confusion_matrix).layout,
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    plot_bgcolor: 'rgba(0,0,0,0)',
                    font: { color: '#ffffff' }
                  }}
                  config={{ responsive: true, displayModeBar: true }}
                  style={{ width: '100%', height: '500px' }}
                />
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Feature Importance Table */}
      {metrics.feature_importance && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="glass-card p-6"
        >
          <h3 className="text-xl font-bold mb-4">Top Features</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-space-600">
                  <th className="text-left py-2">Feature</th>
                  <th className="text-right py-2">Importance</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(metrics.feature_importance)
                  .sort(([,a], [,b]) => b - a)
                  .slice(0, 10)
                  .map(([feature, importance], index) => (
                    <tr key={feature} className="border-b border-space-700">
                      <td className="py-2 font-medium">{feature}</td>
                      <td className="py-2 text-right font-mono text-cosmic-cyan">
                        {importance.toFixed(4)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Metrics