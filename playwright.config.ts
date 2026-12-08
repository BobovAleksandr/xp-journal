import { defineConfig, devices } from "@playwright/test";

// Тесты instant() идут против production-сборки на отдельном порту, чтобы не мешать dev-серверу (:3000).
// Сборка: npm run test:e2e:build, запуск тестов: npm run test:e2e
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { EXPOSE_TESTING_API: "1" },
  },
});
