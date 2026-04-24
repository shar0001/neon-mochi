/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'warm-white': '#F9F9F7',
        'charcoal': '#2D2D2D',
        'mint': '#00FFB2',
        'amber': '#F59E0B',
        'pearl': '#E8E8E0',
      },
    },
  },
  plugins: [],
};
