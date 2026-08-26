/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        medicalBlue: '#005b96',
        medicalBlueDark: '#003d6b',
        medicalBlueLight: '#e8f0fb',
        safeGreen: '#10b981',
        warningAmber: '#f59e0b',
        dangerRed: '#ef4444',
        criticalRed: '#dc2626',
        surface: '#0f1729',
        surfaceMid: '#1a2540',
        surfaceLight: '#243050',
        glassWhite: 'rgba(255,255,255,0.08)',
        glassBorder: 'rgba(255,255,255,0.12)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0f1729 0%, #1a2f5e 50%, #0d2044 100%)',
        'card-gradient': 'linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
        'blue-glow': 'radial-gradient(ellipse at top, #1e4a8a44 0%, transparent 70%)',
        'safe-gradient': 'linear-gradient(135deg, #065f46, #10b981)',
        'danger-gradient': 'linear-gradient(135deg, #7f1d1d, #ef4444)',
        'amber-gradient': 'linear-gradient(135deg, #78350f, #f59e0b)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 3s linear infinite',
        'bounce-dot': 'bounceDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 91, 150, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 91, 150, 0.7)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        bounceDot: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        'glow-blue': '0 0 30px rgba(0, 91, 150, 0.5)',
        'glow-green': '0 0 20px rgba(16, 185, 129, 0.4)',
        'glow-red': '0 0 20px rgba(239, 68, 68, 0.4)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
      }
    },
  },
  plugins: [],
}
