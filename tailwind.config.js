/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/client/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // ─── Palette "Les Ruches de Buc" ─────────────────────────────────
        cream: {
          DEFAULT: '#9fca49', // background principal (vert très clair)
          50: '#FFFFFF',
          100: '#E4EFD8',
          200: '#FBF3DC', // background secondaire (miel clair)
        },
        honey: {
          50: '#FBF2E1',
          100: '#F3DFB4',
          200: '#E7C687',
          300: '#DBAE5E',
          400: '#D29C42',
          500: '#C58B2B', // or miel — couleur de référence
          600: '#A8741F', // variante foncée (contraste AA sur fond clair)
          700: '#8A5E19',
          800: '#6D4A14',
          900: '#4F350E',
        },
        forest: {
          50: '#EBF0ED',
          100: '#CBD9D0',
          200: '#9FB8A8',
          300: '#6E9680',
          400: '#49715A',
          500: '#294638', // vert forêt — couleur de référence
          600: '#243E31',
          700: '#3A5F4A', // vert du footer
          800: '#172A22',
          900: '#101E18',
        },
        ink: {
          DEFAULT: '#20231F', // texte principal
          muted: '#4B4F47',
          soft: '#61655B',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.1rem' }],
        sm: ['0.875rem', { lineHeight: '1.35rem' }],
        base: ['1rem', { lineHeight: '1.65rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.85rem' }],
        '2xl': ['1.5rem', { lineHeight: '2.1rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.35rem' }],
        '4xl': ['2.5rem', { lineHeight: '2.9rem' }],
        '5xl': ['3.25rem', { lineHeight: '3.6rem' }],
        '6xl': ['4rem', { lineHeight: '4.3rem' }],
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
        30: '7.5rem',
      },
      borderRadius: {
        pill: '999px',
        xl2: '1.25rem',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgb(32 35 31 / 0.04), 0 1px 3px 0 rgb(32 35 31 / 0.06)',
        soft: '0 4px 16px -4px rgb(41 70 56 / 0.10)',
        lifted: '0 12px 32px -8px rgb(41 70 56 / 0.16)',
      },
      transitionDuration: {
        250: '250ms',
      },
      backgroundImage: {
        hexagons:
          'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2756%27 height=%2748%27 viewBox=%270 0 56 48%27%3E%3Cpath d=%27M28 0 L56 14 L56 34 L28 48 L0 34 L0 14 Z%27 fill=%27none%27 stroke=%27%23C58B2B%27 stroke-opacity=%270.08%27 stroke-width=%271%27/%3E%3C/svg%3E")',
      },
    },
  },
  plugins: [],
};
