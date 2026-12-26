import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 150_000,
  workers: 1,
  use: {
    baseURL: process.env.ASYMWAR_PREVIEW_URL ?? 'http://127.0.0.1:8083',
    channel: 'chrome',
    headless: true,
    screenshot: 'only-on-failure',
  },
});
