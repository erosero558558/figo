const { test, describe, after, before } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');

const PORT = 8001;
const URL = `http://localhost:${PORT}/proxy.php`;

describe('Proxy Input Validation', () => {
    let phpServer;

    before(async () => {
        // Start PHP built-in server serving the root directory
        // The test is running from the root directory context usually
        phpServer = spawn('php', ['-S', `localhost:${PORT}`, '-t', '.']);

        // Wait for server to start
        await new Promise((resolve) => setTimeout(resolve, 1000));

        phpServer.on('error', (err) => {
            console.error('Failed to start PHP server:', err);
        });
    });

    after(() => {
        if (phpServer) {
            phpServer.kill();
        }
    });

    test('should return 400 when body is missing', async () => {
        const response = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        assert.strictEqual(response.status, 400, 'Expected 400 Bad Request');
        const data = await response.json();
        assert.ok(data.error.includes('Datos inválidos'), 'Error message should mention invalid data');
    });

    test('should return 400 when messages field is missing', async () => {
        const response = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: 'test' })
        });

        assert.strictEqual(response.status, 400, 'Expected 400 Bad Request');
        const data = await response.json();
        assert.ok(data.error.includes('Datos inválidos'), 'Error message should mention invalid data');
    });

    test('should return 400 when messages field is not an array', async () => {
        const response = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: 'not an array' })
        });

        assert.strictEqual(response.status, 400, 'Expected 400 Bad Request');
        const data = await response.json();
        assert.ok(data.error.includes('Datos inválidos'), 'Error message should mention invalid data');
    });

    test('should pass validation (and return 401) when messages is a valid array but no API key', async () => {
        const response = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: [] })
        });

        // 401 means validation passed but API key check failed, which confirms input validation succeeded
        assert.strictEqual(response.status, 401, 'Expected 401 Unauthorized (due to missing API key)');
        const data = await response.json();
        assert.ok(data.error.includes('API key requerida'), 'Error message should mention required API key');
    });
});
