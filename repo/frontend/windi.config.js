import { defineConfig } from 'windicss/helpers'

export default defineConfig({
  theme: {
    extend: {
      colors: {
        neon: {
          blue: '#00f3ff',
          purple: '#bc13fe',
          green: '#0aff00',
        },
        dark: {
          bg: '#050510',
          card: '#0a0a20',
          surface: '#12122a',
        },
      },
      fontFamily: {
        tech: ['Orbitron', 'sans-serif'],
        mono: ['Share Tech Mono', 'monospace'],
      },
      boxShadow: {
        'neon-blue': '0 0 10px #00f3ff, 0 0 20px #00f3ff44',
        'neon-purple': '0 0 10px #bc13fe, 0 0 20px #bc13fe44',
      },
    },
  },
  plugins: [
    require('windicss/plugin/forms'),
  ],
})
