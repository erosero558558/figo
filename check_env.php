<?php

function run_env_tests() {
    $tests = [];

    // Test 1: PHP funciona
    $tests['PHP'] = [
        'status' => true,
        'message' => 'PHP ' . phpversion() . ' funcionando'
    ];

    // Test 2: cURL instalado
    $tests['cURL'] = [
        'status' => function_exists('curl_init'),
        'message' => function_exists('curl_init') ? 'cURL instalado' : 'cURL NO instalado - Necesario para Kimi API'
    ];

    // Test 3: cURL puede salir a internet
    if (function_exists('curl_init')) {
        $ch = curl_init('https://api.moonshot.cn/v1/models');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($httpCode == 401) {
            $tests['Conexión Externa'] = [
                'status' => true,
                'message' => 'Puede conectar a Kimi API (401 = normal sin API key)'
            ];
        } elseif ($error) {
            $tests['Conexión Externa'] = [
                'status' => false,
                'message' => 'No puede salir a internet: ' . $error
            ];
        } else {
            $tests['Conexión Externa'] = [
                'status' => false,
                'message' => 'Código HTTP: ' . $httpCode
            ];
        }
    } else {
        $tests['Conexión Externa'] = [
            'status' => false,
            'message' => 'No se puede probar sin cURL'
        ];
    }

    // Test 4: Escritura en disco
    $tests['Escritura'] = [
        'status' => is_writable(__DIR__),
        'message' => is_writable(__DIR__) ? 'Puede escribir en directorio' : 'NO puede escribir - Revisar permisos'
    ];

    return $tests;
}
?>
