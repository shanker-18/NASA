import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Home, 
  Upload, 
  Brain, 
  BarChart3, 
  Zap,
  Rocket
} from 'lucide-react'

const Navbar = () => {
  const location = useLocation()

  const navItems = [
    { path: '/', name: 'Dashboard', icon: Home },
    { path: '/upload', name: 'Upload Data', icon: Upload },
    { path: '/prediction', name: 'Predict', icon: Brain },
    { path: '/metrics', name: 'Metrics', icon: BarChart3 }
  ]

  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="glass-card m-4 p-4 relative z-20"
    >
      <div className="flex items-center justify-between">
        {/* Logo and Brand */}
        <Link to="/" className="flex items-center space-x-3 group">
          <motion.div
            whileHover={{ rotate: 360, scale: 1.1 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <Zap className="h-8 w-8 text-cosmic-cyan" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute -top-1 -right-1"
            >
              <Rocket className="h-4 w-4 text-cosmic-pink" />
            </motion.div>
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold neon-text">ExoVision AI</h1>
            <p className="text-xs text-space-400">NASA Exoplanet Identifier</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-1">
          {navItems.map((item, index) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative px-4 py-2 rounded-lg transition-all duration-300 group ${
                  isActive 
                    ? 'text-white bg-cosmic-blue bg-opacity-20' 
                    : 'text-space-300 hover:text-white hover:bg-space-700'
                }`}
              >
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center space-x-2"
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.name}</span>
                </motion.div>

                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cosmic-cyan to-cosmic-blue"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}

                {/* Hover effect */}
                <motion.div
                  className="absolute inset-0 rounded-lg bg-cosmic-blue opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                  whileHover={{ scale: 1.05 }}
                />
              </Link>
            )
          })}
        </div>

        {/* Mobile menu button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="md:hidden cosmic-button-secondary p-2"
          onClick={() => {
            // Mobile menu toggle logic would go here
          }}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </motion.button>
      </div>

      {/* Status indicator */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute top-2 right-2 flex items-center space-x-2 text-xs"
      >
        <div className="h-2 w-2 rounded-full bg-green-400"></div>
        <span className="text-space-400">System Online</span>
      </motion.div>
    </motion.nav>
  )
}

export default Navbar