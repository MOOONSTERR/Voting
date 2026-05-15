/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: 'var(--primary-color, #0071BC)',
          orange: 'var(--secondary-color, #F58220)',
        }
      },
      backgroundColor: {
        site: 'var(--bg-color, #f0f7ff)',
        nav: 'var(--nav-color, #ffffff)',
      },
      textColor: {
        site: 'var(--text-color, #1a1a1a)',
      }
    },
  },
  plugins: [],
}
