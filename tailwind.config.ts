import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"]
      },
      colors: {
        lacquer: {
          50: "#fafafa",
          100: "#f4f4f5",
          200: "#e4e4e7",
          300: "#d4d4d8",
          400: "#a1a1aa",
          500: "#71717a",
          600: "#52525b",
          700: "#3f3f46",
          800: "#27272a",
          900: "#18181b",
          950: "#09090b"
        },
        gold: {
          50: "#ffffff",
          100: "#fafafa",
          200: "#f4f4f5",
          300: "#e4e4e7",
          400: "#ffffff",
          500: "#d4d4d8",
          600: "#a1a1aa",
          700: "#71717a",
          800: "#52525b",
          900: "#3f3f46",
          950: "#18181b"
        },
        zalo: "#0068FF",
        telegram: "#229ED9"
      },
      borderRadius: {
        card: "16px",
        btn: "12px"
      },
      boxShadow: {
        "gold-glow": "0 0 0 1px rgba(255, 255, 255, 0.35), 0 10px 30px rgba(255, 255, 255, 0.12)",
        "lacquer-glow": "0 0 0 1px rgba(255, 255, 255, 0.25), 0 10px 30px rgba(255, 255, 255, 0.1)"
      },
      backgroundImage: {
        "vietnam-gradient":
          "radial-gradient(1200px circle at 20% 0%, rgba(255, 255, 255, 0.08), transparent 45%), linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 45%)"
      },
      keyframes: {
        "gold-pulse": {
          "0%, 100%": { boxShadow: "0 12px 40px rgba(255, 255, 255, 0.25)" },
          "50%": { boxShadow: "0 16px 55px rgba(255, 255, 255, 0.5)" }
        }
      },
      animation: {
        "gold-pulse": "gold-pulse 2s ease-in-out infinite"
      }
    }
  },
  plugins: [require("@tailwindcss/typography")]
} satisfies Config;
