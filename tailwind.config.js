/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: { 950: '#0b0614', 900: '#120a20', 800: '#1c1130', 700: '#2a1a45' },
        neon: { pink: '#ff3d9a', orange: '#ff8a3d', cyan: '#3de3ff', yellow: '#ffd23d' },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
