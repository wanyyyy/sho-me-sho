import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";
import packageJson from "./package.json" with { type: "json" };
import { apiRoutes } from "./vite.api-routes";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), tsconfigPaths(), svgr(), apiRoutes()],
  // 화면의 버전 표기는 package.json 의 version 을 그대로 쓴다
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  ...(mode === "dev" && {
    build: {
      sourcemap: true,
    },
  }),
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    port: 5173,
  },
  test: {
    include: ["**/*.{test,spec}.(ts|tsx)"],
    maxWorkers: "25%",
    globals: true,
    environment: "happy-dom",
    setupFiles: ["./src/shared/lib/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov", "json"],
      reportsDirectory: "./coverage",
      include: ["src/entities/**", "src/features/**", "src/shared/**"],
      exclude: ["**/*.d.ts", "**/index.ts", "src/shared/lib/test/**"],
    },
  },
}));
