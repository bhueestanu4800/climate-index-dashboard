import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        panel: '#151515',
        primary: '#10b981',
        accent: '#3b82f6',
        danger: '#ef4444',
        warning: '#f59e0b',
        sbti: '#2dd4bf'
      },
    },
  },
  plugins: [],
};
export default config;
