/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bhu: {
          50: '#f4efe5',
          100: '#e8e0d1',
          200: '#d5cbb7',
          300: '#b9aa90',
          400: '#c46a26',
          500: '#1b6343',
          600: '#165237',
          700: '#12422c',
          800: '#0e3725',
          900: '#0c3322',
          950: '#072216',
        },
        earth: {
          50: '#faf6ef',
          100: '#f4eadb',
          200: '#e6d1b5',
          500: '#c46a26',
          700: '#8a3e0d',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Devanagari"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 8px 24px -14px rgba(12, 51, 34, 0.16), 0 2px 6px -2px rgba(24, 34, 28, 0.06)',
        'card-hover': '0 22px 42px -18px rgba(12, 51, 34, 0.24), 0 6px 14px -6px rgba(196, 106, 38, 0.14)',
      },
    },
  },
  plugins: [],
};
