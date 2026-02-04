/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber': {
          cyan: '#00ffff',
          blue: '#0099ff',
          green: '#00ff41',
          purple: '#9d00ff',
          orange: '#ff6600',
        },
        'deep': {
          black: '#0a0a0a',
          gray: '#111111',
          'gray-light': '#1a1a1a',
        },
      },
      borderRadius: {
        DEFAULT: '0',
        'none': '0',
      },
      fontFamily: {
        'mono': ['monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(0, 255, 255, 0.3)',
        'glow-cyan-lg': '0 0 25px rgba(0, 255, 255, 0.5)',
        'glow-blue': '0 0 15px rgba(0, 153, 255, 0.3)',
        'glow-green': '0 0 15px rgba(0, 255, 65, 0.3)',
      },
    },
  },
  plugins: [],
}
