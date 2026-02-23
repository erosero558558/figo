<?php
/**
 * PROXY PARA KIMI API (Moonshot AI)
 *
 * Este archivo actúa como intermediario entre el frontend y la API de Kimi,
 * solucionando problemas de CORS.
 *
 * Coloca este archivo en tu servidor web (requiere PHP 7.4+)
 */

require_once __DIR__ . '/vendor/autoload.php';

use App\ProxyService;

$service = new ProxyService();
$service->handle();
