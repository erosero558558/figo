<?php
/**
 * Test de configuración del servidor
 * Accede a: http://tu-ip/test.php
 */

header('Content-Type: text/html; charset=utf-8');

require_once 'check_env.php';
$tests = run_env_tests();

// Mostrar resultados
?>
<!DOCTYPE html>
<html>
<head>
    <title>Test - Piel en Armonía</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        h1 { color: #333; }
        .test { padding: 15px; margin: 10px 0; border-radius: 5px; }
        .ok { background: #d4edda; border-left: 5px solid #28a745; }
        .error { background: #f8d7da; border-left: 5px solid #dc3545; }
        .status { font-weight: bold; }
        .ok .status { color: #28a745; }
        .error .status { color: #dc3545; }
        code { background: #f4f4f4; padding: 2px 5px; border-radius: 3px; }
    </style>
</head>
<body>
    <h1>🩺 Test de Configuración - Piel en Armonía</h1>

    <?php foreach ($tests as $name => $test): ?>
        <div class="test <?= $test['status'] ? 'ok' : 'error' ?>">
            <strong><?= htmlspecialchars($name) ?>:</strong>
            <span class="status"><?= $test['status'] ? '✅ OK' : '❌ ERROR' ?></span><br>
            <?= htmlspecialchars($test['message']) ?>
        </div>
    <?php endforeach; ?>

    <h2>Próximos pasos:</h2>
    <ol>
        <li>Si todo está ✅, prueba el chatbot en <a href="index.html">index.html</a></li>
        <li>Si cURL está ❌, instálalo: <code>sudo apt install php-curl</code></li>
        <li>Si Conexión Externa está ❌, revisa el firewall</li>
    </ol>

    <p><small>IP del servidor: <?= $_SERVER['SERVER_ADDR'] ?></small></p>
</body>
</html>
