/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Inter', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        forest: {
          DEFAULT: '#0284C7',
          depths: '#0284C7',
          hover: '#0369A1',
          dark: '#075985',
          night: '#0B1120',
          surface: '#1E293B',
          border: '#334155',
          card: '#1E293B',
          muted: '#94A3B8',
        },
        lime: {
          DEFAULT: '#38BDF8',
          pulse: '#38BDF8',
          hover: '#0EA5E9',
        },
        sage: {
          DEFAULT: '#475569',
          moss: '#475569',
        },
        olive: {
          DEFAULT: '#0D9488',
          gold: '#2DD4BF',
        },
        eucalyptus: {
          DEFAULT: '#0D9488',
        },
        snow: {
          DEFAULT: '#F8FAFC',
          white: '#FFFFFF',
        },
        stone: {
          DEFAULT: '#F8FAFC',
          warm: '#E2E8F0',
        },
        frosted: {
          DEFAULT: '#E2E8F0',
          glass: '#E2E8F0',
        },
        ash: {
          DEFAULT: '#94A3B8',
        },
        pewter: {
          DEFAULT: '#475569',
        },
        ink: {
          DEFAULT: '#0F172A',
        },
        // Compatibilidad con selectores previos mapeados a Azul Clínico Dual
        zafiro: {
          DEFAULT: '#0284C7',
          hover: '#0369A1',
          light: '#F8FAFC',
        },
        esmeralda: {
          DEFAULT: '#0D9488',
          hover: '#0F766E',
          light: '#2DD4BF',
        },
      },
      borderRadius: {
        'cards': '16px',
        'large-cards': '32px',
        'inputs': '8px',
        'full': '1000px',
      },
      boxShadow: {
        'none': 'none',
      },
      letterSpacing: {
        'tight-display': '-0.72px',
        'tight-heading': '-0.4px',
        'tight-subheading': '-0.48px',
        'tight-body': '-0.18px',
        'mono': '0.015em',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-check': {
          '0%': { opacity: '0', transform: 'scale(0.85)' },
          '60%': { transform: 'scale(1.04)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.22s ease-out forwards',
        'scale-check': 'scale-check 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
};


