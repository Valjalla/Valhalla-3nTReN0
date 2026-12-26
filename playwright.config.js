const {defineConfig, devices} = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 3,
  use: {baseURL: 'http://127.0.0.1:8124', locale: 'es-ES', timezoneId: 'Europe/Madrid', serviceWorkers: 'block', trace: 'off'},
  projects: [{name: 'movil', use: {...devices['Pixel 7']}}],
  webServer: {command: 'python3 -m http.server 8124 --bind 127.0.0.1', url: 'http://127.0.0.1:8124/index.html', reuseExistingServer: false}
});
