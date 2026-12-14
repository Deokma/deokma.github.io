import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./tests/e2e', timeout:30000, retries:0, workers:1,
  use:{baseURL:'http://127.0.0.1:4321',browserName:'chromium',viewport:{width:1440,height:1000}},
  webServer:[
    {command:'npm run preview -- --host 127.0.0.1 --port 4322',url:'http://127.0.0.1:4322/pocketlibrary/',reuseExistingServer:false,timeout:30000},
    {command:'node tests/e2e/network-proxy.mjs',url:'http://127.0.0.1:4321/pocketlibrary/',reuseExistingServer:false,timeout:30000}
  ],
});
