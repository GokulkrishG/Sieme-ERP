/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          light: '#F4F4F4',
          card: '#FFFFFF',
          dark: '#272727',
          border: '#EBEBEB',
          subtle: '#F9F9F9'
        },
        finsera: {
          red: '#F4442E',
          green: '#29BF12',
          orange: '#E6943C',
          dark: '#272727',
          gray: '#888888',
          lightGray: '#F4F4F4'
        }
      },
      fontFamily: {
        sans: ['Urbanist', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '26px',
        '4xl': '32px'
      },
      boxShadow: {
        'finsera': '0 4px 24px -2px rgba(0, 0, 0, 0.03), 0 2px 8px -2px rgba(0, 0, 0, 0.02)',
        'floating': '0 24px 48px -12px rgba(0, 0, 0, 0.14), 0 4px 16px -2px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}

