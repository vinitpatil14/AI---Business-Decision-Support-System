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
          bg: "#06030b",
          glass: "rgba(18, 12, 38, 0.45)",
          card: "rgba(29, 20, 58, 0.5)",
          border: "rgba(255, 255, 255, 0.05)",
          accent: "#8B5CF6", // Electric Purple
          accentSecondary: "#06B6D4", // Neon Cyan
          accentPink: "#EC4899", // Hot Pink
          textMain: "#F8FAFC",
          textMuted: "#A78BFA" // Soft Purple/Slate
        }
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
