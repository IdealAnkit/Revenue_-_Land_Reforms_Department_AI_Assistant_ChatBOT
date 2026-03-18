/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Government blue — primary authority color
        primary: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#1d4ed8',
          700: '#1e3a8a',
          800: '#1e3169',
          900: '#172554',
        },
        // Gold / saffron — accent (national colors)
        accent: {
          gold:    '#d97706',
          saffron: '#f59e0b',
          green:   '#16a34a',
          teal:    '#0d9488',
          red:     '#dc2626',
        },
        // Glass surfaces
        glass: {
          light: 'rgba(255, 255, 255, 0.15)',
          dark:  'rgba(5, 10, 30, 0.6)',
          border:'rgba(255, 255, 255, 0.1)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'float':         'float 8s ease-in-out infinite',
        'pulse-glow':    'pulseGlow 3s ease-in-out infinite',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'slide-in-right':'slideInRight 0.3s ease-out',
        'slide-in-up':   'slideInUp 0.3s ease-out',
        'fade-in':       'fadeIn 0.3s ease-out',
        'shimmer':       'shimmer 2s linear infinite',
        'bounce-dots':   'bounceDots 1.4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%':      { transform: 'translateY(-20px) rotate(5deg)' },
          '66%':      { transform: 'translateY(-10px) rotate(-3deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%':      { opacity: '0.8', transform: 'scale(1.05)' },
        },
        slideInLeft:  { '0%': { transform: 'translateX(-100%)', opacity: '0' }, '100%': { transform: 'translateX(0)', opacity: '1' } },
        slideInRight: { '0%': { transform: 'translateX(100%)', opacity: '0' }, '100%': { transform: 'translateX(0)', opacity: '1' } },
        slideInUp:    { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        fadeIn:       { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        shimmer:      { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        bounceDots:   { '0%, 60%, 100%': { transform: 'translateY(0)' }, '30%': { transform: 'translateY(-8px)' } },
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(29, 78, 216, 0.3)',
        'glow':    '0 0 20px rgba(29, 78, 216, 0.4)',
        'glow-lg': '0 0 40px rgba(29, 78, 216, 0.5)',
        'glow-gold':'0 0 20px rgba(217, 119, 6, 0.4)',
        'glass':   '0 8px 32px 0 rgba(14, 30, 80, 0.37)',
      },
    },
  },
  plugins: [],
}
