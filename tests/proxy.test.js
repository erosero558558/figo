const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');

const PORT = 8000;
const BASE_URL = `http://localhost:${PORT}/proxy.php`;

describe('Proxy API Validation Tests', () => {
    let phpServer;

    before(async () => {
        // Start PHP built-in server
        // Using detached: true to create a new process group so we can kill it and its children
        phpServer = spawn('php', ['-S', `localhost:${PORT}`], {
            stdio: 'ignore',
            detached: true
        });

        // Wait for server to be ready
        // Retry logic or simple timeout. Simple timeout is easier for now.
        await new Promise((resolve) => setTimeout(resolve, 1000));
    });

    after(() => {
        if (phpServer) {
            // Kill the process group
            try {
                process.kill(-phpServer.pid);
            } catch (e) {
                console.error('Error killing PHP server:', e);
            }
        }
    });

    test('should return 400 when body is missing', async () => {
        const response = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        // Handling empty response body if any, though 400 usually returns JSON
        let data;
        try {
            data = await response.json();
        } catch (e) {
            data = {};
        }

        assert.strictEqual(response.status, 400, 'Expected status 400 for missing body');
        assert.match(data.error, /Datos inválidos/, 'Expected error message for missing body');
    });

    test('should return 400 when "messages" field is missing', async () => {
        const response = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'moonshot-v1-8k'
            })
        });

        const data = await response.json();

        assert.strictEqual(response.status, 400, 'Expected status 400 for missing messages field');
        assert.strictEqual(data.error, 'Datos inválidos. Se requiere "messages".');
    });

    test('should return 400 when "messages" is not an array', async () => {
        const response = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: "This is a string, not an array"
            })
        });

        const data = await response.json();

        assert.strictEqual(response.status, 400, 'Expected status 400 for invalid messages type');
        assert.strictEqual(data.error, 'Datos inválidos. Se requiere "messages".');
    });

    test('should return 401 when "messages" is valid array but API key is missing', async () => {
        // This confirms that validation passed and code proceeded to check API key
        const response = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [{ role: "user", content: "Hello" }]
            })
        });

        const data = await response.json();

        assert.strictEqual(response.status, 401, 'Expected status 401 for valid input but missing API key');
        assert.strictEqual(data.error, 'API key requerida');
    });
});
