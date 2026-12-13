import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#050814",
        surface: {
          DEFAULT: "#0B1120",
          elevated: "#111827",
          subtle: "#1E293B",
        },
        border: {
          DEFAULT: "rgba(255, 255, 255, 0.08)",
          subtle: "rgba(255, 255, 255, 0.05)",
          bright: "rgba(59, 130, 246, 0.3)",
        },
        accent: {
          blue: {
            DEFAULT: "#2563EB",
            electric: "#0066FF",
            glow: "#38BDF8",
            light: "#60A5FA",
          },
          violet: {
            DEFAULT: "#7C3AED",
            electric: "#8B5CF6",
            light: "#A78BFA",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "radial-highlight": "radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12) 0%, transparent 60%)",
        "mesh-gradient": "linear-gradient(to right bottom, rgba(37, 99, 235, 0.08), rgba(124, 58, 237, 0.05), transparent)",
      },
      boxShadow: {
        glow: "0 0 30px -5px rgba(37, 99, 235, 0.3)",
        "glow-violet": "0 0 30px -5px rgba(124, 58, 237, 0.25)",
        card: "0 4px 20px -2px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
        "card-hover": "0 10px 30px -5px rgba(0, 0, 0, 0.7), 0 0 20px -2px rgba(37, 99, 235, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
