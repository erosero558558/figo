// ========================================
// AVAILABILITY CALENDAR
// ========================================
let currentMonth = new Date();
let selectedDate = null;

function initAvailabilityCalendar() {
    renderAvailabilityCalendar();
}

function renderAvailabilityCalendar() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    // Update header
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    document.getElementById('calendarMonth').textContent = `${monthNames[month]} ${year}`;

    // Get availability data
    const availability = JSON.parse(localStorage.getItem('availability') || '{}');

    // Generate calendar
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const calendar = document.getElementById('availabilityCalendar');
    let html = '';

    // Day headers
    const dayHeaders = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    dayHeaders.forEach(day => {
        html += `<div class="calendar-day-header">${day}</div>`;
    });

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month">${daysInPrevMonth - i}</div>`;
    }

    // Current month days
    const today = new Date().toISOString().split('T')[0];
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateStr === today;
        const isSelected = dateStr === selectedDate;
        const hasSlots = availability[dateStr] && availability[dateStr].length > 0;

        html += `
            <div class="calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${hasSlots ? 'has-slots' : ''}"
                 onclick="selectDate('${dateStr}')"
                 style="position: relative;">
                ${day}
            </div>
        `;
    }

    // Next month days
    const remainingDays = 42 - (firstDay + daysInMonth);
    for (let day = 1; day <= remainingDays; day++) {
        html += `<div class="calendar-day other-month">${day}</div>`;
    }

    calendar.innerHTML = html;
}

function changeMonth(delta) {
    currentMonth.setMonth(currentMonth.getMonth() + delta);
    renderAvailabilityCalendar();
}

function selectDate(dateStr) {
    selectedDate = dateStr;
    renderAvailabilityCalendar();

    // Update selected date display
    const date = new Date(dateStr);
    document.getElementById('selectedDate').textContent = date.toLocaleDateString('es-EC', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Show add slot form
    document.getElementById('addSlotForm').style.display = 'block';

    // Load time slots
    loadTimeSlots(dateStr);
}

function loadTimeSlots(dateStr) {
    const availability = JSON.parse(localStorage.getItem('availability') || '{}');
    const slots = availability[dateStr] || [];

    const list = document.getElementById('timeSlotsList');
    if (slots.length === 0) {
        list.innerHTML = '<p class="empty-message">No hay horarios configurados</p>';
        return;
    }

    list.innerHTML = slots.sort().map(time => `
        <div class="time-slot-item">
            <span class="time">${time}</span>
            <div class="slot-actions">
                <button class="btn-icon danger" onclick="removeTimeSlot('${dateStr}', '${time}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function addTimeSlot() {
    if (!selectedDate) {
        showToast('Selecciona una fecha primero', 'warning');
        return;
    }

    const time = document.getElementById('newSlotTime').value;
    if (!time) {
        showToast('Ingresa un horario', 'warning');
        return;
    }

    const availability = JSON.parse(localStorage.getItem('availability') || '{}');
    if (!availability[selectedDate]) {
        availability[selectedDate] = [];
    }

    if (!availability[selectedDate].includes(time)) {
        availability[selectedDate].push(time);
        localStorage.setItem('availability', JSON.stringify(availability));
        showToast('Horario agregado', 'success');
        document.getElementById('newSlotTime').value = '';
        loadTimeSlots(selectedDate);
        renderAvailabilityCalendar();
    } else {
        showToast('Este horario ya existe', 'warning');
    }
}

function removeTimeSlot(dateStr, time) {
    const availability = JSON.parse(localStorage.getItem('availability') || '{}');
    availability[dateStr] = availability[dateStr].filter(t => t !== time);
    localStorage.setItem('availability', JSON.stringify(availability));
    showToast('Horario eliminado', 'success');
    loadTimeSlots(dateStr);
    renderAvailabilityCalendar();
}
