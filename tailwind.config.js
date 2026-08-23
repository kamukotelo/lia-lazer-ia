/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#FFF5F0',
          100: '#FFE8DC',
          200: '#FFC4A3',
          300: '#FF9F71',
          400: '#FF7A3D',
          500: '#FF5A1F',   /* Primary coral-orange — travel feel */
          600: '#E84A0F',
          700: '#C73A04',
          800: '#9E2D03',
          900: '#7A2203',
        },
        neutral: {
          0:   '#FFFFFF',
          50:  '#F7F8FA',
          100: '#EDEEF2',
          200: '#D9DBE3',
          300: '#B3B8CC',
          400: '#8890A8',
          500: '#5C6480',
          600: '#3D4460',
          700: '#252B45',
          800: '#141929',
          900: '#080C18',
        },
        success:  '#00A86B',
        warning:  '#F59E0B',
        whatsapp: '#25D366',
      },
      fontFamily: {
        sans:    ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
        'xs':  ['0.75rem', { lineHeight: '1.1rem' }],
        'sm':  ['0.825rem', { lineHeight: '1.2rem' }],
        'base':['0.9375rem', { lineHeight: '1.4rem' }],
      },
      borderRadius: {
        'xl':  '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'card':  '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08), 0 16px 32px rgba(0,0,0,0.07)',
        'nav':   '0 -1px 0 rgba(0,0,0,0.06), 0 -8px 24px rgba(0,0,0,0.04)',
        'modal': '0 8px 40px rgba(0,0,0,0.18)',
        'btn':   '0 2px 8px rgba(255,90,31,0.25)',
      },
    },
  },
  plugins: [],
}
