// ========================================
// DASHBOARD
// ========================================
function updateDate() {
    const dateEl = document.getElementById('currentDate');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = new Date().toLocaleDateString('es-EC', options);
}

function loadDashboardData() {
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');

    // Total appointments
    document.getElementById('totalAppointments').textContent = appointments.length;

    // Today's appointments
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = appointments.filter(a => a.date === today && a.status !== 'cancelled');
    document.getElementById('todayAppointments').textContent = todayAppointments.length;

    // Pending callbacks
    const pendingCallbacks = callbacks.filter(c => c.status === 'pendiente');
    document.getElementById('pendingCallbacks').textContent = pendingCallbacks.length;

    // Average rating
    let avgRating = 0;
    if (reviews.length > 0) {
        avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
    }
    document.getElementById('avgRating').textContent = avgRating;

    // Update badges
    document.getElementById('appointmentsBadge').textContent = appointments.filter(a => a.status === 'confirmed').length;
    document.getElementById('callbacksBadge').textContent = pendingCallbacks.length;
    document.getElementById('reviewsBadge').textContent = reviews.length;

    // Load today's appointments list
    const todayList = document.getElementById('todayAppointmentsList');
    if (todayAppointments.length === 0) {
        todayList.innerHTML = '<p class="empty-message">No hay citas para hoy</p>';
    } else {
        todayList.innerHTML = todayAppointments.map(a => `
            <div class="upcoming-item">
                <div class="upcoming-time">
                    <span class="time">${a.time}</span>
                </div>
                <div class="upcoming-info">
                    <span class="name">${a.name}</span>
                    <span class="service">${getServiceName(a.service)}</span>
                </div>
                <div class="upcoming-actions">
                    <a href="tel:${a.phone}" class="btn-icon" title="Llamar">
                        <i class="fas fa-phone"></i>
                    </a>
                    <a href="https://wa.me/${a.phone.replace(/\D/g, '')}" target="_blank" class="btn-icon" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </a>
                </div>
            </div>
        `).join('');
    }

    // Load recent callbacks
    const callbacksList = document.getElementById('recentCallbacksList');
    const recentCallbacks = callbacks.slice(-5).reverse();
    if (recentCallbacks.length === 0) {
        callbacksList.innerHTML = '<p class="empty-message">No hay callbacks pendientes</p>';
    } else {
        callbacksList.innerHTML = recentCallbacks.map(c => `
            <div class="upcoming-item">
                <div class="upcoming-info">
                    <span class="name">${c.telefono}</span>
                    <span class="service">${getPreferenceText(c.preferencia)}</span>
                </div>
                <div class="upcoming-actions">
                    <a href="tel:${c.telefono}" class="btn-icon" title="Llamar">
                        <i class="fas fa-phone"></i>
                    </a>
                </div>
            </div>
        `).join('');
    }
}

function getServiceName(service) {
    const names = {
        consulta: 'Consulta Dermatológica',
        telefono: 'Consulta Telefónica',
        video: 'Video Consulta',
        laser: 'Tratamiento Láser',
        rejuvenecimiento: 'Rejuvenecimiento'
    };
    return names[service] || service;
}

function getPreferenceText(pref) {
    const texts = {
        ahora: 'Lo antes posible',
        '15min': 'En 15 minutos',
        '30min': 'En 30 minutos',
        '1hora': 'En 1 hora'
    };
    return texts[pref] || pref;
}
