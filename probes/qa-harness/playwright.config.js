'use strict';
// Playwright Test variant of the screenshot matrix (toHaveScreenshot). Run: npx playwright test
const { defineConfig } = require('@playwright/test');

const WIDTHS = [360, 720, 1240];
const THEMES = ['light', 'dark'];
module.exports = defineConfig({
  testDir: __dirname,
  testMatch: /.*\.spec\.js$/,
  outputDir: 'out/pwt-results',
  snapshotPathTemplate: '{testDir}/baseline-pwt/{projectName}/{arg}{ext}',
  reporter: 'line',
  workers: 4,
  expect: { toHaveScreenshot: { threshold: 0.1, maxDiffPixelRatio: 0.001, animations: 'disabled', caret: 'hide', scale: 'css' } },
  projects: WIDTHS.flatMap((width) => THEMES.map((theme) => ({
    name: `${width}-${theme}`,
    use: {
      theme, // custom option, declared in visual.spec.js
      viewport: { width, height: 800 },
      deviceScaleFactor: 1,
      isMobile: width === 360,
      hasTouch: width === 360,
      colorScheme: theme === 'dark' ? 'light' : 'dark', // opposite OS preference: data-theme must win
      reducedMotion: 'reduce',
    },
  }))),
});
