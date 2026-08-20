/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Deep navy — the "night flood" base, calm authority of a command center
        navy: {
          950: "#060F1A",
          900: "#0B1B2B",
          800: "#122A40",
          700: "#1B3B55",
          600: "#274F6E",
        },
        // Rising water teal — used for informational / brand accents
        water: {
          400: "#4FD1C5",
          500: "#22B8B0",
          600: "#178A85",
        },
        // Priority scale — the actual language of the product
        critical: "#E63946",
        high: "#F4874B",
        medium: "#F0C929",
        low: "#3BB273",
        mist: "#F3F6F8",
      },
      fontFamily: {
        display: ["Outfit", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "wave-grid":
          "linear-gradient(rgba(79,209,197,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(79,209,197,0.06) 1px, transparent 1px)",
      },
      keyframes: {
        rise: {
          "0%": { transform: "translateY(6px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        ripple: {
          "0%": { transform: "scale(0.9)", opacity: 0.6 },
          "100%": { transform: "scale(2.4)", opacity: 0 },
        },
        drift: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(10px)" },
        },
      },
      animation: {
        rise: "rise 0.5s ease-out both",
        ripple: "ripple 1.8s ease-out infinite",
        drift: "drift 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
