/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      boxShadow: { xs: '0 1px 2px 0 rgb(2 29 65 / 0.06)' },
      backdropBlur: { xs: '4px' },
      scale: { 108: '1.08' },
      colors: {
        cdg: {
          navy: '#0A2C56',
          deepNavy: '#021D41',
          darkNavy: '#011229',
          navyMuted: '#1E3E66',
          blue: '#0364ED',
          blueDark: '#0050C4',
          blueLight: '#3B8EFF',
          teal: '#027B6F',
          tealDark: '#026258',
          tealLight: '#14B8A6',
          green: '#3CB829',
          greenDark: '#2E961C',
          greenLight: '#4ADE38',
          yellow: '#FEC106',
          yellowDark: '#D9A100',
          yellowLight: '#FFD040',
          lightBlue: '#C6E0E2',
          paleBlue: '#F0F6FA',
          iceBlue: '#E5F2F2',
          borderBlue: '#A8D3D4',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
