const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Load admin.js content
const scriptContent = fs.readFileSync(path.join(__dirname, 'admin.js'), 'utf-8');

// Set up JSDOM to mock browser environment with proper origin and DOM elements
const dom = new JSDOM(`
  <!DOCTYPE html>
  <html>
    <body>
      <div id="loginScreen" style="display: none;"></div>
      <div id="adminDashboard" style="display: none;"></div>
      <div id="toastContainer"></div>
    </body>
  </html>
`, {
  url: "http://localhost/", // Fix sessionStorage error
  runScripts: "dangerously"
});

// Load script into JSDOM
const scriptEl = dom.window.document.createElement("script");
scriptEl.textContent = scriptContent;
dom.window.document.body.appendChild(scriptEl);

// Extract the function we want to test from the JSDOM window
const formatDate = dom.window.formatDate;

// Basic validation test suite
function runTests() {
  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`✅ ${name}`);
      passed++;
    } catch (e) {
      console.error(`❌ ${name}`);
      console.error(`   Expected: ${e.expected}`);
      console.error(`   Actual:   ${e.actual}`);
      failed++;
    }
  }

  console.log("--- Testing formatDate ---");

  test('Valid YYYY-MM-DD date', () => {
    assert.strictEqual(formatDate('2023-10-15T12:00:00'), '15 oct 2023');
  });

  test('Valid ISO date string', () => {
    // Note: the output depends on timezone of JSDOM environment,
    // but typically parsing ISO strings works fine
    assert.strictEqual(formatDate('2024-01-01T12:00:00Z'), '1 ene 2024');
  });

  test('Invalid date string', () => {
    assert.strictEqual(formatDate('invalid-date'), 'Fecha inválida');
  });

  test('Empty string', () => {
    assert.strictEqual(formatDate(''), 'Fecha inválida');
  });

  test('Null input', () => {
    assert.strictEqual(formatDate(null), 'Fecha inválida');
  });

  test('Undefined input', () => {
    assert.strictEqual(formatDate(undefined), 'Fecha inválida');
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests();
