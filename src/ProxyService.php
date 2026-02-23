<?php

namespace App;

class ProxyService
{
    public function handle()
    {
        // Habilitar reporte de errores para debug (quitar en producción)
        error_reporting(E_ALL);
        ini_set('display_errors', 1);

        // Configuración de CORS
        $this->sendHeader('Access-Control-Allow-Origin: *');
        $this->sendHeader('Access-Control-Allow-Methods: POST, GET, OPTIONS');
        $this->sendHeader('Access-Control-Allow-Headers: Content-Type, Authorization');
        $this->sendHeader('Content-Type: application/json; charset=utf-8');

        // Manejar peticiones OPTIONS (preflight CORS)
        if ($this->getRequestMethod() === 'OPTIONS') {
            $this->setResponseCode(200);
            $this->terminate();
            return;
        }

        // Endpoint de test
        if ($this->getRequestMethod() === 'GET') {
            $this->sendOutput(json_encode([
                'status' => 'ok',
                'message' => 'Proxy funcionando correctamente',
                'php_version' => phpversion(),
                'curl_enabled' => function_exists('curl_init'),
                'timestamp' => date('Y-m-d H:i:s')
            ]));
            $this->terminate();
            return;
        }

        // Solo aceptar POST para la API
        if ($this->getRequestMethod() !== 'POST') {
            $this->setResponseCode(405);
            $this->sendOutput(json_encode(['error' => 'Método no permitido. Usa POST para la API o GET para test.']));
            $this->terminate();
            return;
        }

        // Leer el cuerpo de la petición
        $input = $this->readInput();
        $data = json_decode($input, true);

        // Validar datos recibidos
        if (!$data || !isset($data['messages']) || !is_array($data['messages'])) {
            $this->setResponseCode(400);
            $this->sendOutput(json_encode(['error' => 'Datos inválidos. Se requiere "messages".']));
            $this->terminate();
            return;
        }

        // API Key de Kimi
        $apiKey = isset($data['api_key']) ? $data['api_key'] : '';

        if (empty($apiKey)) {
            $this->setResponseCode(401);
            $this->sendOutput(json_encode(['error' => 'API key requerida']));
            $this->terminate();
            return;
        }

        // Configuración de la petición a Kimi
        $kimiUrl = 'https://api.moonshot.cn/v1/chat/completions';

        $payload = [
            'model' => isset($data['model']) ? $data['model'] : 'moonshot-v1-8k',
            'messages' => $data['messages'],
            'max_tokens' => isset($data['max_tokens']) ? intval($data['max_tokens']) : 1000,
            'temperature' => isset($data['temperature']) ? floatval($data['temperature']) : 0.7
        ];

        // Inicializar cURL
        $ch = curl_init($kimiUrl);

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'Authorization: Bearer ' . $apiKey
            ],
            CURLOPT_TIMEOUT => 30,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_FOLLOWLOCATION => true
        ]);

        // Ejecutar petición
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);

        curl_close($ch);

        // Manejar errores de cURL
        if ($error) {
            $this->setResponseCode(500);
            $this->sendOutput(json_encode([
                'error' => 'Error de conexión con Kimi API',
                'details' => $error
            ]));
            $this->terminate();
            return;
        }

        // Devolver respuesta de Kimi al cliente
        $this->setResponseCode($httpCode);
        $this->sendOutput($response);
    }

    protected function getRequestMethod()
    {
        return $_SERVER['REQUEST_METHOD'];
    }

    protected function readInput()
    {
        return file_get_contents('php://input');
    }

    protected function sendHeader($header)
    {
        header($header);
    }

    protected function setResponseCode($code)
    {
        http_response_code($code);
    }

    protected function sendOutput($output)
    {
        echo $output;
    }

    protected function terminate()
    {
        exit();
    }
}
