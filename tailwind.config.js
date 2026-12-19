/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Refined crisp white + warm stone + ink charcoal palette
        canvas: '#FAFAF8',
        warm: '#F3F2EC',
        line: '#E6E4DD',
        ink: {
          50: '#F7F7F5',
          100: '#EFEFED',
          200: '#E2E2DE',
          300: '#CDCDC7',
          400: '#8F8F88',
          500: '#64645E',
          600: '#454540',
          700: '#2D2D29',
          800: '#1D1D1A',
          900: '#141412',
          950: '#0C0C0B',
        },
        // Keep navy aliases mapped to refined charcoal/slate so every existing utility stays cohesive
        navy: {
          50: '#F5F5F2',
          100: '#ECECE7',
          200: '#DFDFD8',
          300: '#C9C9C1',
          400: '#8B8B83',
          500: '#5D5D56',
          600: '#3D3D38',
          700: '#2A2A26',
          800: '#1E1E1B',
          900: '#141412',
          950: '#0E0E0D',
        },
        emergency: {
          DEFAULT: '#C81E1E',
          hover: '#9B1C1C',
          light: '#FEF2F2',
          dark: '#7F1D1D',
          border: '#FECACA',
        },
        safe: {
          DEFAULT: '#166534',
          hover: '#14532D',
          light: '#F0FDF4',
          dark: '#052E16',
          border: '#BBF7D0',
        },
        caution: {
          DEFAULT: '#92400E',
          light: '#FFFBEB',
          border: '#FDE68A',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '"Noto Sans Tamil"',
          '"Noto Sans Devanagari"',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'sans-serif',
        ],
        display: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '"Noto Sans Tamil"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 20, 18, 0.04)',
        pop: '0 8px 24px rgba(20, 20, 18, 0.08)',
      },
    },
  },
  plugins: [],
};
