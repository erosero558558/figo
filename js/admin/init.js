// ========================================
// INITIALIZE & EXPORT
// ========================================

function exportData() {
    const data = {
        appointments: JSON.parse(localStorage.getItem('appointments') || '[]'),
        callbacks: JSON.parse(localStorage.getItem('callbacks') || '[]'),
        reviews: JSON.parse(localStorage.getItem('reviews') || '[]'),
        availability: JSON.parse(localStorage.getItem('availability') || '{}'),
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `piel-en-armonia-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Datos exportados correctamente', 'success');
}

// Configuración del Chatbot toggleAIMode (was in admin.js)
function toggleAIMode() {
    const currentMode = localStorage.getItem('forceAI') === 'true';
    const newMode = !currentMode;
    localStorage.setItem('forceAI', newMode.toString());

    if (newMode) {
        showToast('Modo IA real ACTIVADO. El chatbot intentará usar Kimi API.', 'info');
    } else {
        showToast('Modo IA real DESACTIVADO. Usando respuestas locales.', 'info');
    }
}

// Initialization Logic
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔧 Panel de Administración - Piel en Armonía');
    console.log('📊 Contraseña: admin123');

    // Auth Check
    checkAuth();

    // Login Form Listener
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const password = document.getElementById('adminPassword').value;

            if (password === ADMIN_PASSWORD) {
                sessionStorage.setItem('adminLoggedIn', 'true');
                showToast('Bienvenido al panel de administración', 'success');
                showDashboard();
            } else {
                showToast('Contraseña incorrecta', 'error');
            }
        });
    }

    // Navigation Listeners
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;

            // Update active nav
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // Show section
            document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
            document.getElementById(section).classList.add('active');

            // Update title
            const titles = {
                dashboard: 'Dashboard',
                appointments: 'Citas',
                callbacks: 'Callbacks',
                reviews: 'Reseñas',
                availability: 'Disponibilidad'
            };
            document.getElementById('pageTitle').textContent = titles[section];

            // Load section data
            if (section === 'appointments') loadAppointments();
            if (section === 'callbacks') loadCallbacks();
            if (section === 'reviews') loadReviews();
            if (section === 'availability') initAvailabilityCalendar();
        });
    });
});
