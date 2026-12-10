/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        editorial: {
          canvas: 'var(--surface-canvas)',
          card: 'var(--surface-card)',
          ink: 'var(--text-ink)',
          muted: 'var(--text-muted)',
          brand: 'var(--accent-brand)',
          honey: 'var(--accent-honey)'
        },
        teal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e'
        },
        amber: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(15, 118, 110, 0.08)',
        'glass-hover': '0 12px 40px 0 rgba(15, 118, 110, 0.16)',
        floating: '0 14px 38px rgba(0,0,0,0.12), 0 10px 12px rgba(0,0,0,0.08)'
      }
    }
  },
  plugins: []
};
