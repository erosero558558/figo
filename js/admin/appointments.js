// ========================================
// APPOINTMENTS
// ========================================
let currentAppointments = [];

function loadAppointments() {
    currentAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    renderAppointments(currentAppointments);
}

function renderAppointments(appointments) {
    const tbody = document.getElementById('appointmentsTableBody');

    if (appointments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">No hay citas registradas</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = appointments.map(a => `
        <tr>
            <td>
                <strong>${a.name}</strong><br>
                <small>${a.email}</small>
            </td>
            <td>${getServiceName(a.service)}</td>
            <td>${getDoctorName(a.doctor)}</td>
            <td>${formatDate(a.date)}</td>
            <td>${a.time}</td>
            <td>${a.price}</td>
            <td>
                <span class="status-badge status-${a.status || 'confirmed'}">
                    ${getStatusText(a.status || 'confirmed')}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    <a href="tel:${a.phone}" class="btn-icon" title="Llamar">
                        <i class="fas fa-phone"></i>
                    </a>
                    <a href="https://wa.me/${a.phone.replace(/\D/g, '')}" target="_blank" class="btn-icon" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </a>
                    <button class="btn-icon danger" onclick="cancelAppointment(${a.id})" title="Cancelar">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getDoctorName(doctor) {
    const names = {
        rosero: 'Dr. Rosero',
        narvaez: 'Dra. Narváez',
        indiferente: 'Cualquiera'
    };
    return names[doctor] || doctor;
}

function getStatusText(status) {
    const texts = {
        confirmed: 'Confirmada',
        pending: 'Pendiente',
        cancelled: 'Cancelada',
        completed: 'Completada'
    };
    return texts[status] || status;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
}

function filterAppointments() {
    const filter = document.getElementById('appointmentFilter').value;
    let filtered = [...currentAppointments];

    const today = new Date().toISOString().split('T')[0];
    const currentWeek = getWeekRange();
    const currentMonth = new Date().getMonth();

    switch(filter) {
        case 'today':
            filtered = filtered.filter(a => a.date === today);
            break;
        case 'week':
            filtered = filtered.filter(a => a.date >= currentWeek.start && a.date <= currentWeek.end);
            break;
        case 'month':
            filtered = filtered.filter(a => new Date(a.date).getMonth() === currentMonth);
            break;
        case 'confirmed':
        case 'cancelled':
            filtered = filtered.filter(a => (a.status || 'confirmed') === filter);
            break;
    }

    renderAppointments(filtered);
}

function getWeekRange() {
    const now = new Date();
    const start = new Date(now.setDate(now.getDate() - now.getDay()));
    const end = new Date(now.setDate(now.getDate() + 6));
    return {
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0]
    };
}

function searchAppointments() {
    const search = document.getElementById('searchAppointments').value.toLowerCase();
    const filtered = currentAppointments.filter(a =>
        a.name.toLowerCase().includes(search) ||
        a.email.toLowerCase().includes(search) ||
        a.phone.includes(search)
    );
    renderAppointments(filtered);
}

function cancelAppointment(id) {
    if (!confirm('¿Estás seguro de cancelar esta cita?')) return;

    let appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const index = appointments.findIndex(a => a.id === id);

    if (index !== -1) {
        appointments[index].status = 'cancelled';
        localStorage.setItem('appointments', JSON.stringify(appointments));
        showToast('Cita cancelada correctamente', 'success');
        loadAppointments();
        loadDashboardData();
    }
}
