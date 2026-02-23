<?php
/**
 * PROXY PARA KIMI API (Moonshot AI)
 *
 * Este archivo actúa como intermediario entre el frontend y la API de Kimi (Moonshot AI).
 *
 * PROPÓSITO:
 * 1. Resolver problemas de CORS (Cross-Origin Resource Sharing): El navegador puede bloquear
 *    peticiones directas a la API de Moonshot desde el frontend.
 * 2. Ocultar la API Key (Opcional): Actualmente el script acepta la API Key desde el frontend
 *    para flexibilidad, pero se recomienda hardcodearla aquí en producción para mayor seguridad.
 *
 * REQUISITOS:
 * - PHP 7.4 o superior
 * - Extensión PHP cURL habilitada
 * - Extensión PHP JSON habilitada
 */

// Habilitar reporte de errores para debug (IMPORTANTE: Desactivar en producción para no exponer rutas)
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ==========================================
// CONFIGURACIÓN DE CORS
// ==========================================
// Permitir peticiones desde cualquier origen ( * ).
// En producción, cambiar '*' por el dominio específico (ej: https://pielenarmonia.xyz)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// ==========================================
// MANEJO DE PREFLIGHT (OPTIONS)
// ==========================================
// Los navegadores envían una petición OPTIONS antes de un POST para verificar permisos CORS.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ==========================================
// ENDPOINT DE VERIFICACIÓN (GET)
// ==========================================
// Útil para verificar si el servidor PHP y cURL están funcionando correctamente.
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([
        'status' => 'ok',
        'message' => 'Proxy funcionando correctamente',
        'php_version' => phpversion(),
        'curl_enabled' => function_exists('curl_init'),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    exit();
}

// Solo aceptar POST para las peticiones a la API
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido. Usa POST para la API o GET para test.']);
    exit();
}

// ==========================================
// PROCESAMIENTO DE LA PETICIÓN
// ==========================================

// Leer el cuerpo JSON de la petición entrante
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Validar estructura básica
if (!$data || !isset($data['messages']) || !is_array($data['messages'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Datos inválidos. Se requiere el array "messages".']);
    exit();
}

// API Key de Kimi
// Actualmente se recibe desde el frontend, pero se puede definir aquí para mayor seguridad.
// $apiKey = 'sk-TU_API_KEY_AQUI';
$apiKey = isset($data['api_key']) ? $data['api_key'] : '';

if (empty($apiKey)) {
    http_response_code(401);
    echo json_encode(['error' => 'API key requerida']);
    exit();
}

// URL del endpoint de Chat Completions de Kimi / Moonshot
$kimiUrl = 'https://api.moonshot.cn/v1/chat/completions';

// Construir el payload para la API externa
$payload = [
    'model' => isset($data['model']) ? $data['model'] : 'moonshot-v1-8k',
    'messages' => $data['messages'],
    'max_tokens' => isset($data['max_tokens']) ? intval($data['max_tokens']) : 1000,
    'temperature' => isset($data['temperature']) ? floatval($data['temperature']) : 0.7
];

// ==========================================
// PETICIÓN cURL
// ==========================================
$ch = curl_init($kimiUrl);

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true, // Devolver respuesta como string
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey
    ],
    CURLOPT_TIMEOUT => 30, // Timeout en segundos
    CURLOPT_SSL_VERIFYPEER => true, // Verificar certificado SSL (seguridad)
    CURLOPT_FOLLOWLOCATION => true
]);

// Ejecutar la petición
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);

curl_close($ch);

// ==========================================
// RESPUESTA AL CLIENTE
// ==========================================

// Si hubo error de conexión (timeout, DNS, etc.)
if ($error) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Error de conexión con Kimi API',
        'details' => $error
    ]);
    exit();
}

// Devolver la respuesta exacta de la API (incluyendo su código HTTP)
http_response_code($httpCode);
echo $response;
