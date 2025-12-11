/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}", // all your JS/TS/TSX files
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require("tailwindcss-animate"), // add this for animations
  ],
}
