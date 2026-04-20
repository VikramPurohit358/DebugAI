/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        terracotta: {
          50: '#fdf7f4',
          100: '#f7ebe4',
          200: '#ecd2c3',
          300: '#dfb39a',
          400: '#d18f6e',
          500: '#c76d4d',
          600: '#b1573b',
          700: '#934830',
          800: '#783c2b',
          900: '#623327',
        },
      },
    },
  },
  plugins: [],
}

