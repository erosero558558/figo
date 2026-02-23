const http = require('http');

function checkOrigin(origin, shouldBeAllowed) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8000,
      path: '/proxy.php',
      method: 'GET',
      headers: {
        'Origin': origin
      }
    };

    const req = http.request(options, (res) => {
      const acao = res.headers['access-control-allow-origin'];
      console.log(`Origin: ${origin}, Access-Control-Allow-Origin: ${acao}`);

      if (shouldBeAllowed) {
        if (acao === origin) {
          console.log(`PASS: Allowed origin ${origin} was allowed.`);
          resolve(true);
        } else {
          console.error(`FAIL: Allowed origin ${origin} was NOT allowed correctly. Got: ${acao}`);
          resolve(false);
        }
      } else {
        if (acao !== origin && acao !== '*') {
          console.log(`PASS: Disallowed origin ${origin} was NOT allowed.`);
          resolve(true);
        } else {
          console.error(`FAIL: Disallowed origin ${origin} WAS allowed. Got: ${acao}`);
          resolve(false);
        }
      }
    });

    req.on('error', (e) => {
      console.error(`problem with request: ${e.message}`);
      resolve(false);
    });

    req.end();
  });
}

async function runTests() {
  const allowedTests = [
    'http://localhost',
    'http://localhost:8000',
    'http://127.0.0.1',
    'http://127.0.0.1:8000',
    'https://pielenarmonia.xyz',
    'https://www.pielenarmonia.xyz',
    'http://101.47.4.223'
  ];

  const disallowedTests = [
    'http://evil.com',
    'http://attacker.site',
    'null'
  ];

  let passed = true;

  for (const origin of allowedTests) {
    const result = await checkOrigin(origin, true);
    if (!result) passed = false;
  }

  for (const origin of disallowedTests) {
    const result = await checkOrigin(origin, false);
    if (!result) passed = false;
  }

  if (passed) {
    console.log('All tests passed!');
    process.exit(0);
  } else {
    console.error('Some tests failed.');
    process.exit(1);
  }
}

runTests();
