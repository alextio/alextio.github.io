// @ts-check
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import path from "path";

export default defineConfig({
  site: "https://alextio.com",
  server: {
    // Allow MagicDNS hostnames when accessing the dev server over Tailscale
    allowedHosts: [".ts.net"],
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve("./src"),
      },
    },
  },
});
