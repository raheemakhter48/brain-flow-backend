/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#03060f',
        surface: '#0a1020',
        elevated: '#0f1830',
        border: '#1c2742',
        cyan: '#22d3ee',
        purple: '#c084fc',
        green: '#4ade80',
        yellow: '#facc15',
        red: '#f87171',
        text: { primary: '#e6edf7', secondary: '#94a3b8', muted: '#64748b' },
      },
    },
  },
  plugins: [],
};
