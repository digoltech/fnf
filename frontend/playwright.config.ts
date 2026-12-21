import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:3000",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command:
        "uv run --frozen alembic upgrade head && uv run --frozen uvicorn app.main:app --port 8000",
      cwd: "../backend",
      env: {
        DATABASE_URL: "sqlite:///./e2e.db",
        SECURE_COOKIE: "false",
        RUNTIME: "inline",
        REDIS_URL: "",
        AI_MODEL: "",
      },
      url: "http://127.0.0.1:8000/health",
    },
    { command: "pnpm start", url: "http://127.0.0.1:3000" },
  ],
});
