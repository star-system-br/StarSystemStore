/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#181B20',
        paper: '#F6F5F2',
        surface: '#FFFFFF',
        line: '#E3E1DB',
        muted: '#8B8A85',
        accent: 'var(--loja-accent, #4F46E5)',
        'accent-ink': 'var(--loja-accent-ink, #FFFFFF)',
        good: '#1E7F4F',
        warn: '#B5741B',
        bad: '#B4302E',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        perforation:
          'repeating-linear-gradient(to right, var(--loja-accent, #4F46E5) 0, var(--loja-accent, #4F46E5) 6px, transparent 6px, transparent 12px)',
      },
    },
  },
  plugins: [],
}
