/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-blue': '#2A5360',
        'teal': '#04757B',
        'aqua': '#53ABA9',
        'light-bg': '#EADBD4',
      },
    },
  },
  plugins: [],
}

