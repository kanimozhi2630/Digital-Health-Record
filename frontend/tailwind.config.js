/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#e0f2f1',
          DEFAULT: '#009688', // Teal
          dark: '#00796b',
        },
        secondary: {
          light: '#e8f5e9',
          DEFAULT: '#4caf50', // Green
          dark: '#388e3c',
        }
      }
    },
  },
  plugins: [],
}

