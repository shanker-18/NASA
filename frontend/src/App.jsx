import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import Prediction from './pages/Prediction'
import Metrics from './pages/Metrics'
import StarField from './components/StarField'
import './index.css'

function App() {
  return (
    <Router 
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <div className="min-h-screen bg-space-900 text-white relative overflow-hidden">
        {/* Animated starfield background */}
        <StarField />
        
        {/* Main content */}
        <div className="relative z-10">
          <Navbar />
          
          <motion.main
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="container mx-auto px-4 py-8"
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/prediction" element={<Prediction />} />
              <Route path="/metrics" element={<Metrics />} />
            </Routes>
          </motion.main>
        </div>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'bg-space-800 text-white border border-cosmic-blue',
            duration: 4000,
            style: {
              background: '#1a1b3a',
              color: '#fff',
              border: '1px solid #3b82f6',
              borderRadius: '8px'
            }
          }}
        />
      </div>
    </Router>
  )
}

export default App