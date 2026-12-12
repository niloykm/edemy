/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          light: "#FAF9F6",
          dark: "#0D0F12",
        },
        sheet: {
          light: "#FFFFFF",
          dark: "#14171D",
        },
        ink: {
          light: "#111318",
          muted: "#4B5563",
          dark: "#F4F5F7",
        },
        accent: {
          DEFAULT: "#1D4ED8",
          hover: "#1E40AF",
          dark: "#3B82F6",
        },
        background: {
          light: "#FAF9F6",
          dark: "#0D0F12",
        },
        surface: {
          light: "#FFFFFF",
          dark: "#14171D",
        },
        border: {
          light: "#E7E5E0",
          dark: "#242933",
        },
      },
      borderRadius: {
        DEFAULT: "8px",
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
      fontFamily: {
        display: [
          'var(--font-display)',
          'var(--font-sans)',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        sans: [
          'var(--font-sans)',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'var(--font-mono)',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
