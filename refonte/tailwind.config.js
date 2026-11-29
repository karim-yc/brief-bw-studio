/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F5F7',        // gris froid Apple (remplace le crème #F4F2ED)
        ink: {
          DEFAULT: '#1D1D1F',     // texte principal
          2: '#6E6E73',           // texte secondaire — 5:1 sur blanc
          3: '#86868B',           // texte tertiaire — réservé aux grandes tailles
        },
        night: { DEFAULT: '#0D0E11', 2: '#17181C', 3: '#22242A' },
        lime: { DEFAULT: '#E2F129', ink: '#1A1C00', soft: '#F6FBC8' },
        hairline: 'rgba(0,0,0,0.08)',
        // couleurs de statut : réservées aux petits indicateurs, jamais en aplat
        st: {
          soumis: '#8E8E93',
          encours: '#0A84FF',
          simulation: '#BF5AF2',
          valide: '#30D158',
          livre: '#1D1D1F',
          urgent: '#FF453A',
          warn: '#FF9F0A',
        },
        brand: { bnw: '#1D1D1F', marquise: '#C8A96A', pokawa: '#FF7A59' },
      },
      fontFamily: {
        // SF Pro sur les appareils Apple, Inter ailleurs (chargée dans index.html)
        sans: ['"SF Pro Text"', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"SF Pro Display"', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.035em',     // chiffres monumentaux
        tighter: '-0.025em',      // grands titres
        tight: '-0.012em',
        caps: '0.06em',           // petites étiquettes en capitales
      },
      borderRadius: { card: '20px', tile: '16px', pill: '999px' },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)',
        lift: '0 2px 6px rgba(0,0,0,0.06), 0 16px 40px rgba(0,0,0,0.10)',
        sheet: '0 24px 80px rgba(0,0,0,0.18)',
        glow: '0 0 0 1px rgba(226,241,41,0.55), 0 8px 30px rgba(226,241,41,0.35)',
      },
      transitionTimingFunction: { apple: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
