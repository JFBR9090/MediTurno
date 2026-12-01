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
        display: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Seed Sans Mono"', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        forest: {
          DEFAULT: '#3B6E52',
          depths: '#3B6E52',
          hover: '#315D45',
          dark: '#274B37',
          night: '#121714',
          surface: '#1C2420',
          border: '#2B3731',
          card: '#1C2420',
          muted: '#9EB0A4',
        },
        lime: {
          DEFAULT: '#6EE7B7',
          pulse: '#6EE7B7',
          hover: '#5AD6A6',
        },
        sage: {
          DEFAULT: '#526358',
          moss: '#526358',
        },
        olive: {
          DEFAULT: '#C88A55',
          gold: '#FBBF24',
        },
        eucalyptus: {
          DEFAULT: '#3B6E52',
        },
        snow: {
          DEFAULT: '#FAF9F6',
          white: '#FFFFFF',
        },
        stone: {
          DEFAULT: '#FAF9F6',
          warm: '#E5E7E2',
        },
        frosted: {
          DEFAULT: '#E5E7E2',
          glass: '#E5E7E2',
        },
        ash: {
          DEFAULT: '#9EB0A4',
        },
        pewter: {
          DEFAULT: '#526358',
        },
        ink: {
          DEFAULT: '#1A241E',
        },
        // Compatibilidad con selectores previos mapeados a la nueva paleta
        zafiro: {
          DEFAULT: '#3B6E52',
          hover: '#315D45',
          light: '#FAF9F6',
        },
        esmeralda: {
          DEFAULT: '#3B6E52',
          hover: '#315D45',
          light: '#6EE7B7',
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


