/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  safelist: [
    { pattern: /bg-(white|black|gray|red|green|blue|yellow|indigo|purple|pink)(-[0-9]{3})?/ },
    { pattern: /bg-opacity-(100|90|80|70|60|50|40|30|20|10|5|0)/ },
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

