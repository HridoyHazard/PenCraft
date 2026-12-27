/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          50: "#fbf9f4",
          100: "#f5f0e6",
          200: "#e9e0d0",
          300: "#d8c9b2",
          400: "#bca889",
        },
        ink: {
          DEFAULT: "#1c2823",
          700: "#2b3a33",
          600: "#405248",
          500: "#5f7166",
          400: "#849188",
        },
        clay: {
          50: "#fbeee9",
          100: "#f5d8cd",
          500: "#c45d3e",
          600: "#aa482d",
          700: "#873622",
        },
        moss: {
          50: "#eef3ef",
          100: "#d9e4dc",
          500: "#456454",
          600: "#365144",
          700: "#2a4036",
        },
      },
      fontFamily: {
        display: [
          '"Iowan Old Style"',
          '"Palatino Linotype"',
          '"Book Antiqua"',
          "Palatino",
          "Georgia",
          "serif",
        ],
        sans: [
          '"Avenir Next"',
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        paper: "0 1px 2px rgba(28, 40, 35, 0.05), 0 12px 32px -18px rgba(28, 40, 35, 0.25)",
        lift: "0 20px 50px -24px rgba(28, 40, 35, 0.38)",
      },
      maxWidth: {
        reading: "44rem",
      },
    },
  },
  plugins: [],
};
