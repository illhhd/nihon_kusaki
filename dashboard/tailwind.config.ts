import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        kusaki: {
          50: "#f6f7f4",
          100: "#ebeee6",
          200: "#d5dbc9",
          300: "#b4c0a0",
          400: "#8fa176",
          500: "#6d8354",
          600: "#546841",
          700: "#435336",
          800: "#38442e",
          900: "#303a29",
          950: "#181e14",
        },
        sumi: {
          50: "#f7f7f6",
          100: "#e5e4e1",
          200: "#cbc9c3",
          300: "#aaa79e",
          400: "#8f8b80",
          500: "#7a7568",
          600: "#615d53",
          700: "#504d45",
          800: "#43413b",
          900: "#3b3934",
          950: "#211f1c",
        },
        kinari: {
          50: "#fdfcf9",
          100: "#f9f6ee",
          200: "#f2ebda",
          300: "#e8dbbf",
          400: "#dcc8a0",
          500: "#cfb17e",
        },
      },
      fontFamily: {
        sans: [
          '"Noto Sans JP"',
          '"Hiragino Sans"',
          '"Hiragino Kaku Gothic ProN"',
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
