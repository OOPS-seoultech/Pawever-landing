import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, "");

  return {
    plugins: [
      {
        name: "preview-private-routes",
        configurePreviewServer(server) {
          // Match the Cloudflare Pages app-shell rewrites in client/public/_redirects.
          server.middlewares.use((request, _response, next) => {
            const pathname = request.url?.split("?", 1)[0];
            if (
              pathname &&
              /^\/(?:admin(?:\/.*)?|flea\/?|unsubscribe\/?|goods-survey\/order\/?)$/.test(
                pathname
              )
            ) {
              request.url = "/app-shell.html";
            }
            next();
          });
        },
      },
      react(),
      tailwindcss(),
      ...(mode === "development" && env.VITE_ADMIN_REVIEW_MODE === "true"
        ? [
            {
              name: "local-review-fonts",
              transformIndexHtml: (html: string) =>
                html.replace(/<link[^>]+cdn\.jsdelivr\.net[^>]*>/g, ""),
            },
          ]
        : []),
    ],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "client", "src"),
        "@shared": path.resolve(import.meta.dirname, "shared"),
        "@assets": path.resolve(import.meta.dirname, "attached_assets"),
      },
    },
    envDir: path.resolve(import.meta.dirname),
    root: path.resolve(import.meta.dirname, "client"),
    build: {
      outDir: path.resolve(import.meta.dirname, "dist/public"),
      emptyOutDir: true,
    },
    server: {
      port: 3000,
      strictPort: false,
      host: true,
      proxy: {
        "/api": {
          target: env.VITE_API_PROXY_TARGET || "http://localhost:8080",
          changeOrigin: true,
        },
      },
    },
  };
});
