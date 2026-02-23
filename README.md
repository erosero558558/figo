# Piel en Armonía

Sitio web oficial para la clínica dermatológica **Piel en Armonía**. Este proyecto es una aplicación web que presenta los servicios de la clínica, permite agendar citas, y cuenta con un chatbot integrado con inteligencia artificial (Kimi AI / Moonshot) para asistencia al paciente.

## Características

*   **Diseño Moderno y Responsivo**: Interfaz amigable adaptable a dispositivos móviles y de escritorio.
*   **Gestión de Citas**: Formulario para agendar citas presenciales y virtuales.
*   **Chatbot Inteligente**: Asistente virtual impulsado por Kimi AI para responder preguntas frecuentes y guiar a los usuarios.
*   **Panel de Administración**: Panel privado para gestionar citas, callbacks y reseñas.
*   **Multilenguaje**: Soporte básico para cambio de idioma (ES/EN).
*   **Integración con WhatsApp**: Enlaces directos para contacto rápido.

## Estructura del Proyecto

| Archivo | Descripción |
|---------|-------------|
| `index.html` | Página principal del sitio web. |
| `styles.css` | Hoja de estilos principal. |
| `script.js` | Lógica del frontend (chatbot, formularios, interacciones). |
| `proxy.php` | Proxy PHP para comunicar el frontend con la API de Kimi AI (evita problemas de CORS y protege la API Key). |
| `admin.html` | Panel de administración. |
| `admin.css` | Estilos del panel de administración. |
| `admin.js` | Lógica del panel de administración. |

## Requisitos del Servidor

*   **Servidor Web**: Nginx (recomendado) o Apache.
*   **PHP**: Versión 7.4 o superior.
*   **Extensiones PHP**: `curl`, `json`.
*   **Conectividad**: Acceso a internet para que el servidor pueda conectar con `api.moonshot.cn`.

## Instalación y Despliegue

### 1. Configuración de Nginx

Crea un archivo de configuración para el sitio (ej: `/etc/nginx/sites-available/pielenarmonia`):

```nginx
server {
    listen 80;
    server_name pielenarmonia.xyz www.pielenarmonia.xyz;
    # Si no tienes dominio aún, usa la IP:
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
        fastcgi_pass unix:/var/run/php/php-fpm.sock; # Ajusta según tu versión PHP (ej: php8.1-fpm.sock)
        # O si usas TCP: fastcgi_pass 127.0.0.1:9000;
    }

    # Seguridad: Denegar acceso a archivos ocultos
    location ~ /\.ht {
        deny all;
    }
}
```

Habilita el sitio y recarga Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/pielenarmonia /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 2. Permisos de Archivos

Asegúrate de que el usuario del servidor web (usualmente `www-data`) tenga acceso a los archivos:

```bash
sudo chown -R www-data:www-data /var/www/pielenarmonia
sudo chmod -R 755 /var/www/pielenarmonia
```

### 3. Configuración SSL (Opcional pero recomendado)

Si tienes un dominio apuntando al servidor, usa Certbot para habilitar HTTPS:

```bash
sudo certbot --nginx -d pielenarmonia.xyz -d www.pielenarmonia.xyz
```

## Configuración del Chatbot

El chatbot utiliza la API de Kimi AI (Moonshot). La configuración de la API Key se encuentra en el archivo `proxy.php`.

```php
// En proxy.php
$apiKey = 'sk-kimi-lMIpVZxWGocfNOqaKO68Ws54Gi2lBuiFHkyBRA7VlCDWVeW0PWUAup1fUucHjHLZ';
```

> **Nota**: Si la API Key es inválida o expira (Error 401), el chatbot cambiará automáticamente a un "modo offline", respondiendo con una base de conocimiento local predefinida en `script.js`.

### Verificar Conectividad API

Puedes probar si el servidor tiene acceso a la API ejecutando:

```bash
curl -I https://api.moonshot.cn/v1/models
```
Debería devolver una respuesta HTTP (probablemente 401 si no envías auth, pero confirma conectividad). Si hay timeout, revisa el firewall.

## Verificación de Funcionamiento

1.  **Web**: Navega a tu dominio o IP. Debería cargar `index.html`.
2.  **PHP Proxy**: Navega a `/proxy.php`. Debería devolver un JSON indicando que funciona (o un error controlado, no un 404 ni el código fuente PHP).
3.  **Chatbot**: Abre el chat en la web y envía un mensaje. Debería responder (ya sea vía API o local).

## Solución de Problemas

*   **Error 502 Bad Gateway**: Generalmente indica que PHP-FPM no está corriendo o está mal configurado.
    ```bash
    sudo systemctl status php8.1-fpm
    sudo systemctl start php8.1-fpm
    ```
*   **Error 401 en Chatbot**: API Key vencida o incorrecta.
*   **No cargan estilos/JS**: Revisa los permisos de archivos y carpetas (`chmod 755`, `chown www-data`).

## Contacto y Soporte

Si encuentras problemas con el despliegue, verifica los logs de Nginx en `/var/log/nginx/`.
