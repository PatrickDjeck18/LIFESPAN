/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Base colors (User specified)
        'soft-white': '#fdfdfd',
        'deep-charcoal': '#121212',
        'true-black': '#000000',
        
        // Brand & Accents
        'primary': '#22c55e',
        'emerald-to-teal': ['#10b981', '#14b8a6'],
        'sunset-to-red': ['#fb923c', '#ef4444'],
        
        // UI Colors
        'glass-light': 'rgba(255, 255, 255, 0.7)',
        'glass-dark': 'rgba(18, 18, 18, 0.8)',
        'border-light': 'rgba(0, 0, 0, 0.05)',
        'border-dark': 'rgba(255, 255, 255, 0.1)',
      },
      fontFamily: {
        // Using Inter or SF Pro defaults (Inter is a great modern high-contrast sans)
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 10px rgba(0, 0, 0, 0.04)',
        // Neumorphism/Soft UI: Light on top left, dark on bottom right
        'soft-3d-light': '5px 5px 10px rgba(0, 0, 0, 0.05), -5px -5px 10px rgba(255, 255, 255, 0.8)',
        'soft-3d-dark': '5px 5px 10px rgba(0, 0, 0, 0.3), -5px -5px 10px rgba(255, 255, 255, 0.05)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'glow-healthy': '0 0 20px rgba(16, 185, 129, 0.3)',
        'glow-urgent': '0 0 20px rgba(239, 68, 68, 0.4)',
      },
      borderRadius: {
        'bento': '28px',
        'pill': '9999px',
      },
      spacing: {
        'bento-gap': '16px',
      },
      animation: {
        'pulse-urgent': 'pulse-urgent 1.5s ease-in-out infinite',
        'liquid-drain': 'liquid-drain 5s linear infinite',
      },
      keyframes: {
        'pulse-urgent': {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.8, transform: 'scale(0.98)' },
        },
        'liquid-drain': {
          '0%': { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
}
