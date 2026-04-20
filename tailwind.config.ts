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
        brand: {
          50: "#f5f7ff",
          100: "#ebefff",
          500: "#4f6bff",
          600: "#3b54e0",
          700: "#2c3fb3",
        },
        upvote: "#ff4500",
        downvote: "#7193ff",
      },
    },
  },
  plugins: [],
};

export default config;
