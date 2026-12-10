'use strict';
const fs = require('fs');
const path = require('path');
const base = require('@playwright/test');
const { CSP } = require('./csp');

const expect = base.expect;
const test = base.test.extend({ theme: ['light', { option: true }] });
const HTML = fs.readFileSync(process.env.PUZZLE_HTML || path.join(__dirname, 'puzzle.html'), 'utf8');

test.beforeEach(async ({ page, theme }) => {
  // Serve the page from a fake https origin with the CSP header; abort everything else (offline and deterministic).
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.origin !== 'https://puzzle.test') return route.abort();
    return route.fulfill({
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP },
      body: HTML.replace(/<html\b/, `<html data-theme="${theme}"`),
    });
  });
});

test('board renders cleanly', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('https://puzzle.test/#seed=qa-fixed&n=5');
  await expect(page.locator('html')).toHaveAttribute('data-ready', '1');
  await expect(page).toHaveScreenshot('board.png', { fullPage: true });
  expect(errors).toEqual([]);
});
