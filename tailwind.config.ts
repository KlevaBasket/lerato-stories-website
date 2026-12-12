import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        wine:    { DEFAULT: "#6B2737", mid: "#3D1020", dark: "#2D0F1E" },
        gold:    { DEFAULT: "#D4A043", dim: "#A87830", bright: "#E8B84B" },
        bg:      { DEFAULT: "#100408", surface: "#1E0812", surface2: "#2D0F1E" },
        cream:   { DEFAULT: "#F5EAE0" },
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body:    ["'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
