import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        mongo: {
          bg: "#001E2B",       // deepest background
          surface: "#0C2030",  // card / panel background
          "surface-2": "#112733", // elevated surface
          border: "#1C3D4A",   // borders & dividers
          green: "#00ED64",    // primary CTA / accent
          "green-dark": "#00684A", // secondary green
          "green-hover": "#00C853",
          muted: "#89979B",    // placeholder / secondary text
          white: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "mongo-gradient": "linear-gradient(135deg, #001E2B 0%, #023430 100%)",
      },
      boxShadow: {
        "mongo-sm": "0 2px 8px rgba(0,237,100,0.08)",
        "mongo-md": "0 4px 24px rgba(0,237,100,0.12)",
        "mongo-glow": "0 0 24px rgba(0,237,100,0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
