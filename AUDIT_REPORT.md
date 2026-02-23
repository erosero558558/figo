# Reporte de Auditoría de Código - Piel en Armonía

Este documento detalla los hallazgos de la auditoría realizada al código fuente del proyecto. Se identifican vulnerabilidades de seguridad críticas, errores funcionales y oportunidades de mejora en la calidad del código.

## 🚨 Seguridad (Crítica)

### 1. Exposición de Credenciales (API Key)
- **Archivo:** `script.js`
- **Ubicación:** Objeto `CONFIG`, propiedad `apiKey`.
- **Riesgo:** La clave API de Kimi AI está hardcodeada en el código JavaScript del lado del cliente. Cualquier visitante puede verla inspeccionando el código fuente y usarla para realizar peticiones a la API a su costa.
- **Corrección Recomendada:** Eliminar la API key del frontend (`script.js`). La autenticación debe ser manejada exclusivamente en el backend (`proxy.php`) utilizando variables de entorno o un archivo de configuración fuera del directorio web.

### 2. Contraseña de Administración Hardcodeada
- **Archivo:** `admin.js`
- **Ubicación:** `const ADMIN_PASSWORD = 'admin123';`
- **Riesgo:** La contraseña de acceso al panel de administración está visible en texto plano en el código JavaScript. Esto permite el acceso no autorizado al panel de administración.
- **Corrección Recomendada:** Implementar autenticación real en el backend (PHP) con sesiones seguras y contraseñas hasheadas en una base de datos.

### 3. Autenticación Vulnerable en Cliente
- **Archivo:** `admin.js`
- **Ubicación:** Funciones `checkAuth`, `showLogin`, `logout`.
- **Riesgo:** La validación de sesión se realiza únicamente en el navegador (`sessionStorage`). Un atacante puede saltarse el login simplemente estableciendo la variable `adminLoggedIn` a `true` en la consola del navegador.
- **Corrección Recomendada:** Validar la sesión en el servidor en cada petición a `admin.php` o endpoints protegidos.

### 4. Configuración CORS Permisiva
- **Archivo:** `proxy.php`
- **Ubicación:** `header('Access-Control-Allow-Origin: *');`
- **Riesgo:** Permitir cualquier origen (`*`) facilita ataques CSRF y permite que otros sitios web utilicen su proxy para consumir su API key.
- **Corrección Recomendada:** Restringir `Access-Control-Allow-Origin` únicamente al dominio de producción (ej. `https://pielenarmonia.xyz`).

### 5. Exposición de Información del Servidor
- **Archivo:** `test.php`
- **Riesgo:** Este archivo muestra información sensible del servidor (versión de PHP, rutas de archivos, IP del servidor) y permite verificar conectividad externa.
- **Corrección Recomendada:** Eliminar este archivo o restringir su acceso mediante autenticación o IP.

## 🐛 Funcionalidad

### 1. Referencia a Archivo Inexistente
- **Archivo:** `index.html`
- **Ubicación:** `<script src="script-simple.js"></script>`
- **Problema:** El archivo `index.html` intenta cargar `script-simple.js`, el cual no existe en el repositorio.
- **Corrección Recomendada:** Cambiar la referencia a `script.js` y asegurarse de que este archivo contenga todas las funciones necesarias.

### 2. Funciones JavaScript Faltantes
- **Archivo:** `index.html` vs `script.js`
- **Problema:** `index.html` llama a funciones que no están definidas en `script.js` actual, como:
    - `toggleMobileMenu()`
    - `startWebVideo()`
    - `openReviewModal()`
    - `processPayment()`
    - `closePaymentModal()`
    - `changeLanguage()`
- **Impacto:** Los botones del menú móvil, modales de video y pago, y cambio de idioma no funcionarán.
- **Corrección Recomendada:** Implementar estas funciones en `script.js` o recuperar el archivo `script-simple.js` si existía.

### 3. Persistencia de Datos Limitada
- **Archivo:** `admin.js`
- **Ubicación:** Uso de `localStorage` para guardar citas, reseñas, etc.
- **Problema:** Los datos se guardan en el navegador del usuario (admin). Si cambia de dispositivo o borra caché, perderá toda la información. Los datos no son compartidos entre diferentes administradores.
- **Corrección Recomendada:** Implementar una base de datos real (MySQL/SQLite) y endpoints PHP para guardar y recuperar la información.

## 🧹 Calidad de Código

### 1. Logs en Producción
- **Archivo:** `admin.js`, `script.js`
- **Problema:** Uso de `console.log` exponiendo información (ej. contraseña en `admin.js`).
- **Corrección Recomendada:** Eliminar los `console.log` o usar un logger condicional para desarrollo.

### 2. Validación de Entrada
- **Archivo:** `proxy.php`
- **Problema:** Se aceptan parámetros como `max_tokens` y `temperature` sin validar rangos o tipos, lo que podría causar errores en la API de Kimi.
- **Corrección Recomendada:** Validar y sanitizar todos los datos de entrada antes de enviarlos a la API externa.

---
**Nota:** Se recomienda abordar primero los problemas de seguridad crítica antes de proceder con las correcciones funcionales y de calidad.
