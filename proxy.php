<?php
/**
 * PROXY PARA KIMI API (Moonshot AI)
 *
 * Este archivo actúa como intermediario entre el frontend y la API de Kimi,
 * solucionando problemas de CORS.
 *
 * Coloca este archivo en tu servidor web (requiere PHP 7.4+)
 */

if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
} else {
    require_once __DIR__ . '/src/KimiProxy.php';
}

use App\KimiProxy;

$proxy = new KimiProxy();
$proxy->run();
