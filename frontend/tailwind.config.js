/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'surface': '#0B1426', 
        'surface-lighter': '#111C34',
        'surface-card': '#16213E',
        'primary': {
          DEFAULT: '#22C55E', 
          light: '#4ADE80',
          dark: '#16A34A',
        },
        'text': {
          primary: '#E5E7EB',
          secondary: '#9CA3AF',
          dim: '#6B7280',
        },
        'status': {
          available: '#22C55E',
          occupied: '#EF4444',
          reserved: '#F59E0B',
        },
      },
      borderRadius: {
        'DEFAULT': '1rem',
        'lg': '14px',
        'xl': '20px',
      },
      fontFamily: {
        'poppins': ['Poppins', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
