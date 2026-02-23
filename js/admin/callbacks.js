// ========================================
// CALLBACKS
// ========================================
function loadCallbacks() {
    const callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');
    renderCallbacks(callbacks);
}

function renderCallbacks(callbacks) {
    const grid = document.getElementById('callbacksGrid');

    if (callbacks.length === 0) {
        grid.innerHTML = '<p class="empty-message">No hay callbacks registrados</p>';
        return;
    }

    grid.innerHTML = callbacks.map(c => `
        <div class="callback-card ${c.status}">
            <div class="callback-header">
                <span class="callback-phone">${c.telefono}</span>
                <span class="status-badge status-${c.status}">
                    ${c.status === 'pendiente' ? 'Pendiente' : 'Contactado'}
                </span>
            </div>
            <span class="callback-preference">
                <i class="fas fa-clock"></i>
                ${getPreferenceText(c.preferencia)}
            </span>
            <p class="callback-time">
                <i class="fas fa-calendar"></i>
                ${new Date(c.fecha).toLocaleString('es-EC')}
            </p>
            <div class="callback-actions">
                <a href="tel:${c.telefono}" class="btn btn-phone btn-sm">
                    <i class="fas fa-phone"></i>
                    Llamar
                </a>
                ${c.status === 'pendiente' ? `
                    <button class="btn btn-primary btn-sm" onclick="markContacted('${c.fecha}')">
                        <i class="fas fa-check"></i>
                        Marcar contactado
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function filterCallbacks() {
    const filter = document.getElementById('callbackFilter').value;
    let callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');

    if (filter !== 'all') {
        callbacks = callbacks.filter(c => c.status === filter);
    }

    renderCallbacks(callbacks);
}

function markContacted(fecha) {
    let callbacks = JSON.parse(localStorage.getItem('callbacks') || '[]');
    const callback = callbacks.find(c => c.fecha === fecha);

    if (callback) {
        callback.status = 'contactado';
        localStorage.setItem('callbacks', JSON.stringify(callbacks));
        showToast('Marcado como contactado', 'success');
        loadCallbacks();
        loadDashboardData();
    }
}
