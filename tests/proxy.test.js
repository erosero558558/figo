const { test } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const net = require('node:net');

// Helper to find a free port
function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, () => {
      const port = server.address().port;
      server.close(() => {
        resolve(port);
      });
    });
  });
}

test('CORS Preflight Handling', async (t) => {
  let phpServer;

  try {
    // Get a free port
    const port = await getFreePort();
    const serverUrl = `http://localhost:${port}/proxy.php`;
    console.log(`Using port ${port}`);

    // Start PHP server
    phpServer = spawn('php', ['-S', `localhost:${port}`], {
      stdio: 'ignore',
      detached: false
    });

    phpServer.on('error', (err) => {
      console.error('Failed to start PHP server:', err);
    });

    // Wait for server to be ready
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Make OPTIONS request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    console.log(`Sending OPTIONS request to ${serverUrl}`);
    const response = await fetch(serverUrl, {
      method: 'OPTIONS',
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    // Assert response status
    assert.strictEqual(response.status, 200, 'OPTIONS request should return 200 OK');

    // Check CORS headers
    const origin = response.headers.get('access-control-allow-origin');
    assert.strictEqual(origin, '*', `Access-Control-Allow-Origin header incorrect: ${origin}`);

    const allowMethods = response.headers.get('access-control-allow-methods');
    assert.ok(allowMethods && allowMethods.includes('OPTIONS'), `Access-Control-Allow-Methods should include OPTIONS. Got: ${allowMethods}`);

  } catch (err) {
    console.error('Test failed:', err);
    throw err;
  } finally {
    // Kill the PHP server
    if (phpServer) {
        phpServer.kill();
    }
  }
});
