/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        medieval: ['"IM Fell English SC"', 'serif'],
        // Puedes agregar otras fuentes medievales si quieres
      },
      colors: {
        parchment: "#f4ecd8",
      oak: "#4a341c",
      gold: "#c89f66",
      red: "#99222d",
        indigo: {
          900: "#2b076e",
          500: "#5b21b6"
        },
        parchmentText: "#3d2c0f",
        background: "#1f1f2e",
      },
      backgroundImage: {
        // Si tienes una textura de pergamino, pon la ruta real aquí:
        'parchment': "url('/assets/textures/parchment.jpg')",
        // O solo usa gradiente medieval:
        'dnd-gradient': 'radial-gradient(ellipse at top, #2d1812 0%, #1e1210 100%)',
      }
    }
  },
  plugins: [],
}
