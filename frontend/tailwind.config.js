/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          900: '#0a0b1e',
          800: '#1a1b3a',
          700: '#2a2b5a',
          600: '#3a3b7a',
          500: '#4a4b9a',
          400: '#5a5bba',
          300: '#6a6bda',
          200: '#7a7bfa',
          100: '#8a8bff'
        },
        cosmic: {
          purple: '#6b46c1',
          blue: '#3b82f6',
          cyan: '#06b6d4',
          pink: '#ec4899',
          orange: '#f59e0b'
        }
      },
      fontFamily: {
        'space': ['Orbitron', 'monospace'],
        'nasa': ['NASA', 'sans-serif']
      },
      backgroundImage: {
        'space-gradient': 'linear-gradient(135deg, #0a0b1e 0%, #1a1b3a 50%, #2a2b5a 100%)',
        'cosmic-gradient': 'linear-gradient(45deg, #6b46c1, #3b82f6, #06b6d4)',
        'aurora': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'nebula': 'radial-gradient(ellipse at center, #ff6b6b, #4ecdc4, #45b7d1)'
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'spin-slow': 'spin 3s linear infinite',
        'twinkle': 'twinkle 2s ease-in-out infinite alternate',
        'orbit': 'orbit 10s linear infinite',
        'float': 'float 4s ease-in-out infinite'
      },
      keyframes: {
        twinkle: {
          '0%': { opacity: '0.3', transform: 'scale(0.8)' },
          '100%': { opacity: '1', transform: 'scale(1.2)' }
        },
        orbit: {
          '0%': { transform: 'rotate(0deg) translateX(100px) rotate(0deg)' },
          '100%': { transform: 'rotate(360deg) translateX(100px) rotate(-360deg)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' }
        }
      },
      boxShadow: {
        'cosmic': '0 0 20px rgba(107, 70, 193, 0.5)',
        'glow': '0 0 30px rgba(59, 130, 246, 0.6)',
        'aurora': '0 0 40px rgba(102, 126, 234, 0.8)'
      }
    },
  },
  plugins: [],
}