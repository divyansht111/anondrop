/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0D0D0F',
        surface: '#18181B',
        border: '#27272A',
        accent: {
          DEFAULT: '#7C3AED',
          light: '#A78BFA',
        },
        text: {
          primary: '#FAFAFA',
          muted: '#A1A1AA',
        },
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
