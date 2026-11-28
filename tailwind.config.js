/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10262E',      // deep blue-green, body and headings
        teal: { DEFAULT: '#0F766E', dark: '#0B5A54' },
        pulse: { DEFAULT: '#D92D43', dark: '#B01E33', soft: '#FDECEE' }, // emergency only
        amber: { soft: '#FFF4DC', ink: '#7A5200' },
        mist: '#EAF2F1',
        paper: '#FAFCFB',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
