/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hunter: {
          bg: "#0B0E14",
          card: "rgba(22, 28, 38, 0.45)",
          border: "rgba(255, 255, 255, 0.08)",
          primary: "#00d4ff",   // Neon blue
          secondary: "#a855f7", // Purple accent
          accent: "#ff007f",    // Neon pink
          success: "#10b981",
          warning: "#f59e0b",
          dark: "#121824",
          light: "#94a3b8"
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Rajdhani', 'Outfit', 'sans-serif']
      },
      boxShadow: {
        'glow-blue': '0 0 15px rgba(0, 212, 255, 0.35)',
        'glow-purple': '0 0 15px rgba(168, 85, 247, 0.35)',
        'glow-pink': '0 0 15px rgba(255, 0, 127, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
