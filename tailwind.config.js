/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8'
        },
        mint: '#38bdf8',
        coral: '#fb7185'
      },
      boxShadow: {
        soft: '0 18px 42px -20px rgba(37, 99, 235, 0.35)'
      }
    }
  },
  plugins: []
};
