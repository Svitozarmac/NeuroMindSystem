/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'status-live': '#22C55E',
        'status-configuration': '#F59E0B',
        'status-onhold': '#F97316',
        'status-closed': '#9CA3AF',
      }
    },
  },
  plugins: [],
}
