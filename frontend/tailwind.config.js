/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cds: {
          dark: '#001233',
          navy: '#001E4D',
          blue: '#00338D',
          royal: '#0047B3',
          sky: '#EDF3FC',
          yellow: '#FFD200',
          'yellow-dark': '#E5BC00',
          'yellow-soft': '#FFF9DB',
          surface: '#F5F7FA',
          border: '#DDE3EC',
          card: '#FFFFFF'
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', '"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      },
      boxShadow: {
        'crm-card': '0 1px 2px rgba(0, 18, 51, 0.04), 0 0 0 1px rgba(221, 227, 236, 0.85)',
        'crm-elevated': '0 8px 24px -6px rgba(0, 18, 51, 0.12), 0 0 0 1px rgba(221, 227, 236, 0.9)'
      }
    },
  },
  plugins: [],
}
