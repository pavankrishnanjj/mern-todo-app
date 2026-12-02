import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // On GitHub Pages the site lives at /mern-todo-app/, locally it's just /
  base: command === "build" ? "/mern-todo-app/" : "/",
  server: {
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
}));
