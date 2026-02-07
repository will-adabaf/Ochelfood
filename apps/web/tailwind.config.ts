import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#d64e2a',
          primary: '#d64e2a',
          secondary: '#0f766e',
          accent: '#f97316',
          muted: '#64748b',
          background: '#f8fafc',
          surface: '#ffffff'
        }
        ,
        // Flat aliases to ensure utility names like `bg-brand-background` exist
        'brand-primary': '#d64e2a',
        'brand-secondary': '#0f766e',
        'brand-accent': '#f97316',
        'brand-muted': '#64748b',
        'brand-background': '#f8fafc',
        'brand-surface': '#ffffff'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      }
    }
  },
  plugins: []
};

export default config;
