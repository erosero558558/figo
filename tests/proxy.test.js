const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');

const PORT = 8000;
const BASE_URL = `http://localhost:${PORT}`;

describe('Proxy Health Check', () => {
    let phpServer;

    before((context) => {
        return new Promise((resolve, reject) => {
            // Start PHP server
            // -S localhost:8000 runs the built-in server
            phpServer = spawn('php', ['-S', `localhost:${PORT}`], {
                stdio: 'ignore' // Suppress output to keep test output clean
            });

            phpServer.on('error', (err) => {
                console.error('Failed to start PHP server:', err);
                reject(err);
            });

            // Give the server a moment to start
            setTimeout(() => {
                resolve();
            }, 1000);
        });
    });

    after(() => {
        if (phpServer) {
            phpServer.kill();
        }
    });

    test('GET /proxy.php should return 200 OK and valid JSON health check', async () => {
        const response = await fetch(`${BASE_URL}/proxy.php`);

        assert.strictEqual(response.status, 200, 'HTTP status should be 200');

        const contentType = response.headers.get('content-type');
        assert.match(contentType, /application\/json/, 'Content-Type should be application/json');

        const data = await response.json();

        // Verify structure matches proxy.php output
        assert.strictEqual(data.status, 'ok', 'Status field should be "ok"');
        assert.strictEqual(data.message, 'Proxy funcionando correctamente', 'Message should match');
        assert.ok(data.php_version, 'Should return PHP version');
        assert.strictEqual(typeof data.curl_enabled, 'boolean', 'curl_enabled should be a boolean');
        assert.ok(data.timestamp, 'Should return a timestamp');
    });

    test('GET /proxy.php should include CORS headers', async () => {
        const response = await fetch(`${BASE_URL}/proxy.php`);

        assert.strictEqual(response.headers.get('access-control-allow-origin'), '*', 'CORS Allow Origin should be *');
        assert.ok(response.headers.get('access-control-allow-methods').includes('GET'), 'CORS Allow Methods should include GET');
    });
});
