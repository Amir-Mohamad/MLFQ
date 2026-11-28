import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        mission: {
          bg: "#090D16",
          card: "rgba(15, 23, 42, 0.65)",
          border: "rgba(148, 163, 184, 0.15)",
          q0: "#10B981",
          q0alt: "#06B6D4",
          q1: "#F59E0B",
          q2: "#8B5CF6",
          q2alt: "#F43F5E",
          q3: "#6366F1",
        },
      },
      boxShadow: {
        glow: "0 0 24px rgba(16, 185, 129, 0.35)",
        "glow-amber": "0 0 24px rgba(245, 158, 11, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;