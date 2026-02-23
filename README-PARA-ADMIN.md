# Piel en Armonía - Instrucciones para el Servidor

## Archivos incluidos

| Archivo | Descripción |
|---------|-------------|
| `index.html` | Página principal del sitio |
| `styles.css` | Estilos CSS |
| `script.js` | JavaScript (chatbot, formularios, etc.) |
| `proxy.php` | Proxy para conectar con Kimi AI API |
| `admin.html` | Panel de administración |
| `admin.css` | Estilos del admin |
| `admin.js` | JavaScript del admin |

## Configuración de Nginx

Agrega esto a tu configuración de Nginx (ej: `/etc/nginx/sites-available/pielenarmonia`):

```nginx
server {
    listen 80;
    server_name pielenarmonia.xyz www.pielenarmonia.xyz;
    # O si no tienes dominio aún:
    # server_name 101.47.4.223;

    root /var/www/pielenarmonia;
    index index.html index.php;

    # Logs
    access_log /var/log/nginx/pielenarmonia.access.log;
    error_log /var/log/nginx/pielenarmonia.error.log;

    location / {
        try_files $uri $uri/ =404;
    }

    # PHP (necesario para proxy.php)
    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php-fpm.sock; # Ajusta según tu versión PHP
        # O: fastcgi_pass 127.0.0.1:9000;

        # Opcional: pasar variable de entorno aquí si no está en otro lado
        # fastcgi_param KIMI_API_KEY "tu-api-key-aqui";
    }

    # Seguridad
    location ~ /\.ht {
        deny all;
    }
}
```

Luego:
```bash
sudo ln -s /etc/nginx/sites-available/pielenarmonia /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Requisitos del Servidor

- ✅ Nginx
- ✅ PHP 7.4+ con extensiones: `curl`, `json`
- ✅ cURL externo habilitado (para llamar a api.moonshot.cn)

## Verificar que funciona

1. **Web estática**: http://101.47.4.223/ o http://pielenarmonia.xyz/
2. **PHP funciona**: http://101.47.4.223/proxy.php (debe devolver error JSON, no 404)
3. **Chatbot**: Abrir la web y probar el chat

## Configuración del Chatbot (IMPORTANTE)

El chatbot usa la API de Kimi AI (Moonshot). Por seguridad, la API key debe configurarse como una variable de entorno en el servidor.

**Nombre de la variable:** `KIMI_API_KEY`

### Configuración en Nginx (recomendado)

En el bloque `server` o `location ~ \.php$`:

```nginx
fastcgi_param KIMI_API_KEY "TU_API_KEY_AQUI";
```

Luego recarga Nginx: `sudo systemctl reload nginx`

### Configuración en Apache

En `.htaccess` o configuración del virtual host:

```apache
SetEnv KIMI_API_KEY "TU_API_KEY_AQUI"
```

**Si la key no está configurada**, el chatbot devolverá un error 500 y no funcionará.

## Probar cURL desde el servidor

```bash
# Verificar que cURL puede salir a internet
curl -I https://api.moonshot.cn/v1/models

# Debe devolver HTTP 401 (normal, sin API key válida)
# Si devuelve timeout o error de conexión, revisar firewall
```

## Solución de Problemas

### Error 502 Bad Gateway (PHP)
Verificar que PHP-FPM está corriendo:
```bash
sudo systemctl status php8.1-fpm  # o tu versión
sudo systemctl start php8.1-fpm
```

### Error 401 en el chatbot
La API key de Kimi está vencida. El chatbot funcionará en "modo offline" con respuestas locales.

### No carga el CSS/JS
Verificar permisos:
```bash
sudo chown -R www-data:www-data /var/www/pielenarmonia
sudo chmod -R 755 /var/www/pielenarmonia
```

## SSL (Opcional pero recomendado)

Con Certbot:
```bash
sudo certbot --nginx -d pielenarmonia.xyz -d www.pielenarmonia.xyz
```

---

## Contacto

Si hay problemas, el chatbot funciona en modo offline incluso sin la API de Kimi.
