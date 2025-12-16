/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Space Grotesk'", "ui-sans-serif", "system-ui"],
      },
      colors: {
        accent: {
          DEFAULT: "#0b6bcb",
          muted: "#0a5cae",
        },
      },
      backgroundImage: {
        mesh: "radial-gradient(circle at 20% 20%, rgba(11,107,203,0.18), transparent 25%), radial-gradient(circle at 80% 0%, rgba(12,84,157,0.16), transparent 25%), radial-gradient(circle at 30% 80%, rgba(14,116,144,0.18), transparent 25%)",
      },
    },
  },
  plugins: [],
};
