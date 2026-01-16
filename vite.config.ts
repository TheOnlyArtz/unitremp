import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      manifest: {
        name: "UniRide Israel",
        short_name: "UniRide",
        description: "Student Carpooling for Israeli Universities",
        theme_color: "#0052FF",
        background_color: "#F8FAFC",
        display: "standalone",
        orientation: "portrait",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      devOptions: {
        enabled: true, // Allows PWA testing in localhost
      },
    }),
  ],
  resolve: {
    alias: {
      "@": "/src", // Use @ for clean imports
    },
  },
  server: {
    host: "0.0.0.0", // Enable subnet access for dev server
  },
});
