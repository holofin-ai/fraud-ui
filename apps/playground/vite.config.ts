import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [react()],
  resolve:
    command === "serve"
      ? {
          alias: {
            "@holofin/fraud-react/styles.css": resolve(
              __dirname,
              "../../packages/react/src/styles.css",
            ),
            "@holofin/fraud-react": resolve(__dirname, "../../packages/react/src/index.ts"),
            "@holofin/fraud-core": resolve(__dirname, "../../packages/core/src/index.ts"),
          },
        }
      : undefined,
}));
