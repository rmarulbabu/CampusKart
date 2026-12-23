/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: { 950: '#0a0a12', 900: '#10101c', 800: '#171726', 700: '#1f1f33' },
        electric: '#3b82f6',
        violet2: '#8b5cf6',
        cyan2: '#22d3ee',
      },
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'] },
      boxShadow: { glow: '0 0 40px rgba(99,102,241,.35)' },
    },
  },
  plugins: [],
};
