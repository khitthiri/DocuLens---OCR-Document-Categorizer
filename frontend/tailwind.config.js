import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(0)", opacity: "0.9" },
          "50%": { opacity: "0.4" },
          "100%": { transform: "translateY(100%)", opacity: "0.9" },
        },
      },
      animation: {
        scan: "scan 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        doculens: {
          primary: "#F5A623", // lens glint / focus amber
          "primary-content": "#1A1814",
          secondary: "#5B8DEF",
          accent: "#3DDC97",
          neutral: "#1E1E24",
          "base-100": "#121317", // deep workspace
          "base-200": "#1A1B21",
          "base-300": "#24262E",
          "base-content": "#E7E7EA",
          info: "#5B8DEF",
          success: "#3DDC97",
          warning: "#F5A623",
          error: "#F26D6D",
          "--rounded-box": "0.5rem",
          "--rounded-btn": "0.375rem",
        },
      },
    ],
  },
};
