<?php

use PHPUnit\Framework\TestCase;
use App\KimiProxy;
use phpmock\phpunit\PHPMock;

class KimiProxyTest extends TestCase {

    use PHPMock;

    public function testCurlErrorHandling() {
        // Mock curl_exec to return false (failure)
        $curlExecMock = $this->getFunctionMock('App', 'curl_exec');
        $curlExecMock->expects($this->once())->willReturn(false);

        // Mock curl_error to return error message
        $curlErrorMock = $this->getFunctionMock('App', 'curl_error');
        $curlErrorMock->expects($this->once())->willReturn('Simulated connection error');

        // Mock curl_init and curl_setopt_array to prevent actual network calls
        $curlInitMock = $this->getFunctionMock('App', 'curl_init');
        $curlInitMock->expects($this->once())->willReturn(new stdClass()); // Return dummy resource

        $curlSetoptMock = $this->getFunctionMock('App', 'curl_setopt_array');
        $curlSetoptMock->expects($this->once());

        $curlCloseMock = $this->getFunctionMock('App', 'curl_close');
        $curlCloseMock->expects($this->once());

        $curlGetInfoMock = $this->getFunctionMock('App', 'curl_getinfo');
        $curlGetInfoMock->expects($this->once())->willReturn(0);

        // Instantiate our testable proxy
        $proxy = new TestableKimiProxy();

        // Run
        $proxy->run();

        // Assert
        $this->assertEquals(500, $proxy->responseCode);

        $outputData = json_decode($proxy->output, true);
        $this->assertEquals('Simulated connection error', $outputData['details']);
        $this->assertEquals('Error de conexión con Kimi API', $outputData['error']);
    }
}

class TestableKimiProxy extends KimiProxy {
    public $responseCode;
    public $output;
    public $headers = [];

    protected function getRequestMethod() {
        return 'POST';
    }

    protected function getInput() {
        return json_encode([
            'messages' => [['role' => 'user', 'content' => 'test']],
            'api_key' => 'test_key'
        ]);
    }

    protected function sendHeader($header) {
        $this->headers[] = $header;
    }

    protected function setResponseCode($code) {
        $this->responseCode = $code;
    }

    protected function terminate() {
        // Do nothing
    }

    protected function emit($data) {
        $this->output = $data;
    }
}
