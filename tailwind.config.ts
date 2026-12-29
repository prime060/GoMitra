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
        // GoMitra Logo-Derived Design System
        brand: {
          gold: "#FFBC4C",          // Primary golden yellow
          "light-green": "#81ae46", // Natural light green
          "soft-green": "#EAF3DF",  // Soft natural green
          "soft-yellow": "#EAF3DF", // Replaced with soft green tone
          terracotta: "#B85A2B",    // Terracotta brown
          orange: "#D76A2E",        // Burnt orange
          "dark-brown": "#614337",  // Dark brown
          cream: "#F5E1BA",         // Warm cream
          ivory: "#FFFAED",         // Light ivory
          cocoa: "#382820",         // Dark cocoa
          "secondary-brown": "#79513A", // Secondary brown
          "muted-gold": "#D89B42",   // Muted gold
          border: "#E9D4AE",         // Soft border
          surface: "#FFFDF7",        // Card surface
          muted: "#9E8268",          // Muted text
        },
        // Semantic Token Mapping
        primary: {
          50: "#FFFDFA",
          100: "#FFF8B4",
          200: "#FFE885",
          300: "#FFD55C",
          400: "#FFC44D",
          500: "#FFBC4C", // Primary Golden Yellow
          600: "#EAA538",
          700: "#D89B42", // Muted Gold
          800: "#B87B28",
          900: "#8E5B15",
        },
        terracotta: {
          50: "#FDF8F5",
          100: "#F9ECE4",
          200: "#F2D5C4",
          300: "#E8B49B",
          400: "#D76A2E", // Burnt Orange
          500: "#B85A2B", // Terracotta Brown
          600: "#9E4920",
          700: "#79513A", // Secondary Brown
          800: "#5C3A27",
          900: "#382820", // Dark Cocoa
        },
        ivory: {
          50: "#FFFAED", // Light Ivory
          100: "#FFF6E5",
          200: "#F5E1BA", // Warm Cream
          300: "#E9D4AE", // Soft Border
          400: "#DFC89E",
          500: "#CFB585",
        },
        cocoa: {
          700: "#79513A",
          800: "#4A3528",
          900: "#382820", // Dark Cocoa Headings
        },
        // Keeping nature for subtle botanical/success indicators only
        nature: {
          50: "#F2F8F4",
          100: "#E2F0E6",
          500: "#2E7D32", // Natural green
          600: "#27682B",
          700: "#1E5222",
        },
      },
      fontFamily: {
        sans: [
          "'Slabo 27px'",
          "'Noto Sans Telugu'",
          "'Tiro Devanagari Hindi'",
          "Georgia",
          "serif",
        ],
        serif: [
          "'Ultra'",
          "'Noto Sans Telugu'",
          "'Tiro Devanagari Hindi'",
          "Georgia",
          "serif",
        ],
        display: [
          "'Ultra'",
          "'Noto Sans Telugu'",
          "'Tiro Devanagari Hindi'",
          "Georgia",
          "serif",
        ],
        subheading: [
          "'Slabo 27px'",
          "'Noto Sans Telugu'",
          "'Tiro Devanagari Hindi'",
          "Georgia",
          "serif",
        ],
        telugu: ["'Noto Sans Telugu'", "'Slabo 27px'", "sans-serif"],
        hindi: ["'Tiro Devanagari Hindi'", "'Slabo 27px'", "sans-serif"],
        english: ["'Slabo 27px'", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 2px 8px -1px rgba(56, 40, 32, 0.07), 0 1px 3px -1px rgba(56, 40, 32, 0.04)",
        elevated: "0 10px 25px -3px rgba(56, 40, 32, 0.12), 0 4px 6px -2px rgba(56, 40, 32, 0.05)",
        tactile: "0 3px 0 0 #D89B42",
        "tactile-terracotta": "0 3px 0 0 #79513A",
        "gold-glow": "0 4px 14px 0 rgba(255, 188, 76, 0.35)",
        "warm-glow": "0 4px 14px 0 rgba(215, 106, 46, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
