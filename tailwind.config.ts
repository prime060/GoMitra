import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Nature-inspired Agricultural Palette
        nature: {
          50: "#f0f7f4",
          100: "#dbeef5",
          200: "#b7decb",
          300: "#8ac79f",
          400: "#52b788",
          500: "#40916c",
          600: "#2d6a4f",
          700: "#1b4332",
          800: "#133124",
          900: "#0b1d15",
        },
        ivory: {
          50: "#fdfbf7",
          100: "#faf7f2",
          200: "#f4f0ea",
          300: "#eae3d7",
          400: "#ded4c3",
          500: "#cfc1ab",
        },
        earth: {
          50: "#faf6f0",
          100: "#f3ece0",
          200: "#e9dfd1",
          300: "#d8c7b5",
          400: "#c2ab94",
          500: "#a68a68",
          600: "#8c7853",
          700: "#6e5d3f",
          800: "#544730",
          900: "#3d3322",
        },
        charcoal: {
          50: "#f6f7f8",
          100: "#e8eaec",
          200: "#d0d4d7",
          300: "#a8b0b5",
          400: "#79838a",
          500: "#576066",
          600: "#434b51",
          700: "#343a40",
          800: "#262a2e",
          900: "#1a1d20",
          950: "#121416",
        },
        terracotta: {
          50: "#fdf6f0",
          100: "#faebd9",
          200: "#f4d3b3",
          300: "#ebb485",
          400: "#de8d54",
          500: "#c85a17",
          600: "#b44810",
          700: "#92340d",
          800: "#75280e",
          900: "#5e200e",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "'Noto Sans'",
          "'Noto Sans Telugu'",
          "'Noto Sans Devanagari'",
          "sans-serif",
        ],
        telugu: ["'Noto Sans Telugu'", "sans-serif"],
        hindi: ["'Noto Sans Devanagari'", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 8px -1px rgba(27, 67, 50, 0.08), 0 1px 3px -1px rgba(27, 67, 50, 0.04)",
        elevated: "0 10px 25px -3px rgba(27, 67, 50, 0.1), 0 4px 6px -2px rgba(27, 67, 50, 0.05)",
        tactile: "0 3px 0 0 rgba(27, 67, 50, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
