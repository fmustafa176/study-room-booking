import { defineConfig, devices } from "@playwright/test";

const APP = "http://localhost:3100";
const API = "http://localhost:4100";

// Starts its own API and production server on separate ports. Run `npm run build` first.
export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: { baseURL: APP, ...devices["Desktop Chrome"] },
  webServer: [
    { command: "node mock-api/server.mjs", url: `${API}/api/v1/resources`, env: { PORT: "4100" } },
    {
      command: "npx next start -p 3100",
      url: `${APP}/login`,
      env: { API_BASE_URL: API, NEXTAUTH_URL: APP, NEXTAUTH_SECRET: "e2e-only-secret" },
    },
  ],
});
