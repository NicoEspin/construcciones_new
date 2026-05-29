/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        satoshi: ['Satoshi', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        '11.1': '11.1px',
        '12.33': '12.33px',
        '15.74': '15.74px',
        '16.5': '16.5px',
        '18.57': '18.57px',
        '20': '20px',
        '21': '21px',
        '24': '24px',
      },
      spacing: {
        '15.3': '15.3px',
        '23.2': '23.2px',
        '26.2': '26.2px',
        '30': '30px',
        '34.38': '34.38px',
        '67.5': '67.5px',
        '89.45': '89.45px',
        '154': '154px',
        '172.1': '172.1px',
        '186': '186px',
        '201': '201px',
        '411': '411px',
      },
      colors: {
        muros: {
          orange: "#FF7A00",
          dark: "#252525",
          gray: "#F4F4F5"
        }
      },
      boxShadow: {
        card: "0 12px 30px rgba(15, 23, 42, 0.12)"
      },
      borderRadius: {
        xl: "1.25rem"
      }
    }
  },
  plugins: []
};


