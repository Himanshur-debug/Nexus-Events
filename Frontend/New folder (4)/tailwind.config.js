/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        brand: {
          50: "#FFF4F0",
          100: "#FFE5DC",
          200: "#FFC9B6",
          300: "#FFA183",
          400: "#F6764E",
          500: "#E85C33",
          600: "#D94E28",
          700: "#B83B1A",
          800: "#942F16",
          900: "#782917",
          950: "#431407",
        },
        canvas: {
          light: "#FAF8F5",
          dark: "#121110",
        },
        surface: {
          light: "#FFFFFF",
          dark: "#1C1B19",
          mutedLight: "#F3EFE9",
          mutedDark: "#252320",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(23, 23, 23, 0.04), 0 8px 24px -8px rgba(23, 23, 23, 0.08)",
        elevated: "0 4px 12px -2px rgba(23, 23, 23, 0.06), 0 20px 40px -16px rgba(23, 23, 23, 0.14)",
      },
    },
  },
  plugins: [],
};
