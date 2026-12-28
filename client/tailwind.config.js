/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        mplad: {
          50: "#ecfdf5",
          500: "#10b981",
          900: "#064e3b",
        },
      },
    },
  },
  plugins: [],
};
