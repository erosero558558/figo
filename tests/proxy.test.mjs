import { test, after, before } from 'node:test';
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';

const PORT = 8000;
const BASE_URL = `http://localhost:${PORT}`;

let server;

// Helper to wait for server to be ready
async function waitForServer() {
    // Try for up to 3 seconds
    for (let i = 0; i < 30; i++) {
        try {
            // GET /proxy.php returns 200 OK as a health check
            const res = await fetch(`${BASE_URL}/proxy.php`, { method: 'GET' });
            if (res.ok) return;
            // If server responds with something else, it might be an error but it's up
            if (res.status === 405 || res.status === 401) {
                // If it's up but returns error, that's fine too as long as it's reachable
                return;
            }
        } catch (e) {
            // ignore connection refused while server starts
        }
        await setTimeout(100);
    }
    throw new Error('Server failed to start');
}

before(async () => {
    // Start PHP server
    // -S starts built-in web server
    server = spawn('php', ['-S', `localhost:${PORT}`], {
        stdio: 'ignore', // Suppress output to keep test logs clean
        detached: false
    });

    // Wait for server to be ready
    await waitForServer();
});

after(() => {
    if (server) {
        server.kill();
    }
});

test('proxy.php should return 401 when API key is missing', async (t) => {
    const response = await fetch(`${BASE_URL}/proxy.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            messages: [{ role: 'user', content: 'test' }]
        })
    });

    assert.strictEqual(response.status, 401, 'Status code should be 401');

    const data = await response.json();
    assert.deepStrictEqual(data, { error: 'API key requerida' }, 'Error message should match');
});

test('proxy.php should return 401 when API key is empty', async (t) => {
    const response = await fetch(`${BASE_URL}/proxy.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            api_key: '',
            messages: [{ role: 'user', content: 'test' }]
        })
    });

    assert.strictEqual(response.status, 401, 'Status code should be 401');

    const data = await response.json();
    assert.deepStrictEqual(data, { error: 'API key requerida' }, 'Error message should match');
});
