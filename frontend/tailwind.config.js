/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        richBlack: '#0B0D0C',
        charcoal: '#171A18',
        charcoalBorder: '#2A2D2B',
        gold: '#E8BD59',
        goldHover: '#F5D477',
        warmWhite: '#F7F5EF',
        mutedGrey: '#92938D',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
