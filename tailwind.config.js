/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: '#0E8C9B',
          dark: '#086873',
          light: '#3EC0D2',
          surface: '#E8F7FA',
          soft: '#F0F9FB',
        },
        ink: {
          DEFAULT: '#132228',
          muted: '#5A7079',
          light: '#889DA5',
          border: 'rgba(19, 34, 40, 0.08)',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F7FAFC',
          hover: '#F0F4F6',
        },
        srb: {
          fuchsia: '#E91E63', // Nuova area 2026
          grey: '#3C4043',    // Già presente 2025
          cyan: '#0284C7',    // Sito puntuale oggetto di istanza
          buffer: '#0E8C9B'   // Buffer area di ricerca
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(14, 140, 155, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'float': '0 10px 30px -5px rgba(19, 34, 40, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.05)',
        'sheet': '0 -8px 30px rgba(0, 0, 0, 0.12)',
      },
      borderRadius: {
        'panel': '20px',
        'card': '14px',
      }
    },
  },
  plugins: [],
};
