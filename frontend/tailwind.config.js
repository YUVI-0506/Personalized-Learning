/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17212b",
        paper: "#f7f8f2",
        clay: "#d96f5d",
        mint: "#2fa87c",
        lagoon: "#227c9d",
        saffron: "#f3b23b",
        grape: "#6d5bd0",
      },
      boxShadow: {
        soft: "0 12px 30px rgba(23, 33, 43, 0.08)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
