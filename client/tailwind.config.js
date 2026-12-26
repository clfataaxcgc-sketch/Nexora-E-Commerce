import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14181F',
        surface: '#F7F8FA',
        line: '#E4E7EC',
        brand: {
          DEFAULT: '#2955F5',
          dark: '#1E3FCC',
          light: '#EEF1FF',
        },
        signal: {
          teal: '#00C2A8',
          coral: '#FF5630',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  daisyui: {
    themes: [
      {
        datasheet: {
          primary: '#2955F5',
          'primary-content': '#FFFFFF',
          secondary: '#00C2A8',
          accent: '#FF5630',
          neutral: '#14181F',
          'base-100': '#FFFFFF',
          'base-200': '#F7F8FA',
          'base-300': '#E4E7EC',
          info: '#2955F5',
          success: '#00C2A8',
          warning: '#F5A623',
          error: '#FF5630',
        },
      },
    ],
    darkTheme: 'datasheet',
  },
  plugins: [daisyui],
};
