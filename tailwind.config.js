/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        hydro: {
          bg: '#0D2818',
          'bg-mid': '#1A3C28',
          'bg-light': '#264D38',
          surface: 'rgba(20, 60, 35, 0.85)',
          'surface-variant': 'rgba(255, 255, 255, 0.06)',
          glass: 'rgba(255, 255, 255, 0.08)',
          primary: '#4CAF50',
          'primary-light': '#66BB6A',
          'primary-dark': '#388E3C',
          accent: '#76FF03',
          border: 'rgba(255, 255, 255, 0.12)',
          'border-light': 'rgba(255, 255, 255, 0.08)',
          error: '#EF5350',
          'error-light': 'rgba(239, 83, 80, 0.15)',
          warning: '#FFB74D',
          'warning-light': 'rgba(255, 183, 77, 0.15)',
          success: '#66BB6A',
          'success-light': 'rgba(102, 187, 106, 0.15)',
          info: '#42A5F5',
          'info-light': 'rgba(66, 165, 245, 0.15)',
          nft: '#66BB6A',
          'nft-light': 'rgba(102, 187, 106, 0.15)',
          'dutch-bucket': '#FFB74D',
          'dutch-bucket-light': 'rgba(255, 183, 77, 0.15)',
          both: '#42A5F5',
          'both-light': 'rgba(66, 165, 245, 0.15)',
        },
      },
    },
  },
  plugins: [],
};
