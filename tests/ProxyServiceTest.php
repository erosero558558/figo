<?php

namespace App;

// Mock functions in the same namespace as the class under test
function curl_exec($ch) {
    return \Tests\ProxyServiceTest::$mockCurlExecResult;
}

function curl_error($ch) {
    return \Tests\ProxyServiceTest::$mockCurlErrorResult;
}

function curl_init($url = null) {
    return 'ch';
}

function curl_setopt_array($ch, $options) {
    // No-op
}

function curl_getinfo($ch, $opt = null) {
    return \Tests\ProxyServiceTest::$mockCurlHttpCode;
}

function curl_close($ch) {
    // No-op
}

namespace Tests;

use PHPUnit\Framework\TestCase;
use App\ProxyService;

class ProxyServiceTest extends TestCase
{
    public static $mockCurlExecResult;
    public static $mockCurlErrorResult;
    public static $mockCurlHttpCode;

    protected function setUp(): void
    {
        // Reset mocks
        self::$mockCurlExecResult = true;
        self::$mockCurlErrorResult = '';
        self::$mockCurlHttpCode = 200;
    }

    public function testCurlErrorHandling()
    {
        // Simulate failure
        self::$mockCurlExecResult = false;
        self::$mockCurlErrorResult = 'Simulated connection error';
        self::$mockCurlHttpCode = 0;

        $service = new TestableProxyService();
        $service->mockInput = json_encode([
            'messages' => [['role' => 'user', 'content' => 'hello']],
            'api_key' => 'test_key'
        ]);

        $service->handle();

        $this->assertEquals(500, $service->responseCode);

        $response = json_decode($service->output, true);
        $this->assertIsArray($response);
        $this->assertArrayHasKey('error', $response);
        $this->assertEquals('Error de conexión con Kimi API', $response['error']);
        $this->assertArrayHasKey('details', $response);
        $this->assertEquals('Simulated connection error', $response['details']);
    }

    public function testSuccessfulRequest()
    {
        // Simulate success
        self::$mockCurlExecResult = '{"choices": [...]}';
        self::$mockCurlErrorResult = '';
        self::$mockCurlHttpCode = 200;

        $service = new TestableProxyService();
        $service->mockInput = json_encode([
            'messages' => [['role' => 'user', 'content' => 'hello']],
            'api_key' => 'test_key'
        ]);

        $service->handle();

        $this->assertEquals(200, $service->responseCode);
        $this->assertEquals('{"choices": [...]}', $service->output);
    }
}

class TestableProxyService extends ProxyService
{
    public $responseCode;
    public $output;
    public $mockInput;

    protected function getRequestMethod()
    {
        return 'POST';
    }

    protected function readInput()
    {
        return $this->mockInput;
    }

    protected function sendHeader($header)
    {
        // Capture header if needed
    }

    protected function setResponseCode($code)
    {
        $this->responseCode = $code;
    }

    protected function sendOutput($output)
    {
        $this->output = $output;
    }

    protected function terminate()
    {
        // Do nothing to allow test to inspect state
    }
}
