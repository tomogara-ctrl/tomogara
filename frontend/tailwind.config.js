/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        surface: '#111111',
        surfaceLight: '#1a1a1a',
        border: '#2a2a2a',
        primary: '#ff3333',
        primaryHover: '#ff5555',
        primaryGlow: 'rgba(255, 51, 51, 0.5)',
        text: '#ffffff',
        textSecondary: '#a0a0a0',
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
      },
      boxShadow: {
        'glow': '0 0 20px rgba(255, 51, 51, 0.3)',
        'glow-lg': '0 0 40px rgba(255, 51, 51, 0.5)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 51, 51, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 51, 51, 0.6)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
