/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Manrope', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Inter', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        petroleo: '#123B50',
        medico: {
          DEFAULT: '#1687A8',
          hover: '#126E8A',
          dark: '#2296B8',
        },
        niebla: '#E8F3F5',
        fondo: '#F7F9FA',
        tinta: '#243746',
      },
      borderRadius: {
        cards: '14px',
        'large-cards': '16px',
        inputs: '10px',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(18, 59, 80, 0.05)',
        card: '0 4px 12px -2px rgba(18, 59, 80, 0.06), 0 1px 3px 0 rgba(18, 59, 80, 0.04)',
        elevated: '0 12px 32px -4px rgba(18, 59, 80, 0.14), 0 4px 10px -2px rgba(18, 59, 80, 0.06)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-in-right': 'slide-in-right 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};
