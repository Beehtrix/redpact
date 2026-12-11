/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { rollupOptions: { input: ["index.html", "signin.html"] } },
  server: { headers: { "Content-Security-Policy": "frame-src 'self'; frame-ancestors 'self'" } },
  test: { environment: "jsdom", css: { include: [/scrollbars\.css/] } },
});
