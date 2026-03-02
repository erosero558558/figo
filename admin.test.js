const { describe, it, beforeEach } = require('node:test');
const assert = require('assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.resolve(__dirname, 'admin.html'), 'utf8');
const js = fs.readFileSync(path.resolve(__dirname, 'admin.js'), 'utf8');

describe('admin.js', () => {
    let window, document;

    beforeEach(() => {
        const dom = new JSDOM(html, {
            url: 'http://localhost/',
            runScripts: 'dangerously'
        });
        window = dom.window;
        document = window.document;

        // Mock localStorage and sessionStorage
        const storageMock = () => {
            let store = {};
            return {
                getItem: key => store[key] || null,
                setItem: (key, value) => store[key] = value.toString(),
                removeItem: key => delete store[key],
                clear: () => store = {}
            };
        };

        Object.defineProperty(window, 'localStorage', { value: storageMock() });
        Object.defineProperty(window, 'sessionStorage', { value: storageMock() });

        // Mock alert and confirm
        window.alert = () => {};
        window.confirm = () => true;

        const script = document.createElement('script');
        script.textContent = js;
        document.body.appendChild(script);
    });

    describe('Utility Functions', () => {
        it('should return correct service names', () => {
            assert.strictEqual(window.getServiceName('consulta'), 'Consulta Dermatológica');
            assert.strictEqual(window.getServiceName('telefono'), 'Consulta Telefónica');
            assert.strictEqual(window.getServiceName('video'), 'Video Consulta');
            assert.strictEqual(window.getServiceName('laser'), 'Tratamiento Láser');
            assert.strictEqual(window.getServiceName('rejuvenecimiento'), 'Rejuvenecimiento');
            assert.strictEqual(window.getServiceName('unknown'), 'unknown');
        });

        it('should return correct preference texts', () => {
            assert.strictEqual(window.getPreferenceText('ahora'), 'Lo antes posible');
            assert.strictEqual(window.getPreferenceText('15min'), 'En 15 minutos');
            assert.strictEqual(window.getPreferenceText('30min'), 'En 30 minutos');
            assert.strictEqual(window.getPreferenceText('1hora'), 'En 1 hora');
            assert.strictEqual(window.getPreferenceText('unknown'), 'unknown');
        });

        it('should return correct doctor names', () => {
            assert.strictEqual(window.getDoctorName('rosero'), 'Dr. Rosero');
            assert.strictEqual(window.getDoctorName('narvaez'), 'Dra. Narváez');
            assert.strictEqual(window.getDoctorName('indiferente'), 'Cualquiera');
            assert.strictEqual(window.getDoctorName('unknown'), 'unknown');
        });

        it('should return correct status texts', () => {
            assert.strictEqual(window.getStatusText('confirmed'), 'Confirmada');
            assert.strictEqual(window.getStatusText('pending'), 'Pendiente');
            assert.strictEqual(window.getStatusText('cancelled'), 'Cancelada');
            assert.strictEqual(window.getStatusText('completed'), 'Completada');
            assert.strictEqual(window.getStatusText('unknown'), 'unknown');
        });
    });

    describe('DOM and Authentication Functions', () => {
        it('should show and auto-remove toast notifications', () => {
            window.showToast('Test Message', 'success', 'Test Title');

            const toastContainer = document.getElementById('toastContainer');
            assert.strictEqual(toastContainer.children.length, 1);

            const toast = toastContainer.children[0];
            assert.ok(toast.classList.contains('toast'));
            assert.ok(toast.classList.contains('success'));
            assert.strictEqual(toast.querySelector('.toast-title').textContent, 'Test Title');
            assert.strictEqual(toast.querySelector('.toast-message').textContent, 'Test Message');

            // Close toast manually
            const closeBtn = toast.querySelector('.toast-close');
            closeBtn.click();
            assert.strictEqual(toastContainer.children.length, 0);
        });

        it('should manage login screen visibility', () => {
            window.showLogin();
            assert.strictEqual(document.getElementById('loginScreen').style.display, 'flex');
            assert.strictEqual(document.getElementById('adminDashboard').style.display, 'none');
        });

        it('should manage dashboard visibility', () => {
            window.showDashboard();
            assert.strictEqual(document.getElementById('loginScreen').style.display, 'none');
            assert.strictEqual(document.getElementById('adminDashboard').style.display, 'flex');

            // Dashboard implicitly updates date
            const dateEl = document.getElementById('currentDate');
            assert.ok(dateEl.textContent.length > 0);
        });

        it('should check auth and show dashboard if logged in', () => {
            window.sessionStorage.setItem('adminLoggedIn', 'true');
            window.checkAuth();

            assert.strictEqual(document.getElementById('loginScreen').style.display, 'none');
            assert.strictEqual(document.getElementById('adminDashboard').style.display, 'flex');
        });

        it('should check auth and show login if not logged in', () => {
            window.sessionStorage.removeItem('adminLoggedIn');
            window.checkAuth();

            assert.strictEqual(document.getElementById('loginScreen').style.display, 'flex');
            assert.strictEqual(document.getElementById('adminDashboard').style.display, 'none');
        });

        it('should logout correctly', () => {
            // Mock reload
            let reloaded = false;
            delete window.location;
            window.location = { reload: () => { reloaded = true; } };

            window.sessionStorage.setItem('adminLoggedIn', 'true');
            window.logout();

            assert.strictEqual(window.sessionStorage.getItem('adminLoggedIn'), null);

            const toastContainer = document.getElementById('toastContainer');
            assert.ok(toastContainer.innerHTML.includes('Sesión cerrada'));
        });
    });

    describe('Dashboard Data and Rendering', () => {
        beforeEach(() => {
            const today = new Date().toISOString().split('T')[0];

            // Setup some test data in localStorage
            window.localStorage.setItem('appointments', JSON.stringify([
                { id: 1, name: 'John Doe', email: 'john@example.com', phone: '0991234567', service: 'consulta', doctor: 'rosero', date: today, time: '10:00', price: '$50', status: 'confirmed' },
                { id: 2, name: 'Jane Doe', email: 'jane@example.com', phone: '0997654321', service: 'laser', doctor: 'narvaez', date: '2023-01-01', time: '11:00', price: '$100', status: 'cancelled' }
            ]));

            window.localStorage.setItem('callbacks', JSON.stringify([
                { telefono: '0981112222', preferencia: 'ahora', fecha: new Date().toISOString(), status: 'pendiente' },
                { telefono: '0983334444', preferencia: '30min', fecha: '2023-01-01T10:00:00Z', status: 'contactado' }
            ]));

            window.localStorage.setItem('reviews', JSON.stringify([
                { name: 'Alice', rating: 5, text: 'Great service!', date: '2023-01-02', verified: true },
                { name: 'Bob', rating: 4, text: 'Good', date: '2023-01-03', verified: false }
            ]));
        });

        it('should load dashboard data correctly', () => {
            window.loadDashboardData();

            assert.strictEqual(document.getElementById('totalAppointments').textContent, '2');
            assert.strictEqual(document.getElementById('todayAppointments').textContent, '1');
            assert.strictEqual(document.getElementById('pendingCallbacks').textContent, '1');
            assert.strictEqual(document.getElementById('avgRating').textContent, '4.5');

            // Check badges
            assert.strictEqual(document.getElementById('appointmentsBadge').textContent, '1'); // confirmed
            assert.strictEqual(document.getElementById('callbacksBadge').textContent, '1'); // pending
            assert.strictEqual(document.getElementById('reviewsBadge').textContent, '2');

            // Check lists
            const todayList = document.getElementById('todayAppointmentsList');
            assert.ok(todayList.innerHTML.includes('John Doe'));
            assert.ok(!todayList.innerHTML.includes('Jane Doe'));

            const callbacksList = document.getElementById('recentCallbacksList');
            assert.ok(callbacksList.innerHTML.includes('0981112222'));
        });

        it('should load appointments table', () => {
            window.loadAppointments();

            const tbody = document.getElementById('appointmentsTableBody');
            assert.ok(tbody.innerHTML.includes('John Doe'));
            assert.ok(tbody.innerHTML.includes('Jane Doe'));
            assert.ok(tbody.innerHTML.includes('Dr. Rosero'));
            assert.ok(tbody.innerHTML.includes('Cancelada'));
        });

        it('should load callbacks grid', () => {
            window.loadCallbacks();

            const grid = document.getElementById('callbacksGrid');
            assert.ok(grid.innerHTML.includes('0981112222'));
            assert.ok(grid.innerHTML.includes('0983334444'));
            assert.ok(grid.innerHTML.includes('Pendiente'));
            assert.ok(grid.innerHTML.includes('Contactado'));
        });

        it('should load reviews grid and stats', () => {
            window.loadReviews();

            assert.strictEqual(document.getElementById('adminAvgRating').textContent, '4.5');
            assert.strictEqual(document.getElementById('totalReviewsCount').textContent, '2 reseñas');

            const grid = document.getElementById('reviewsGrid');
            assert.ok(grid.innerHTML.includes('Alice'));
            assert.ok(grid.innerHTML.includes('Great service!'));
            assert.ok(grid.innerHTML.includes('Bob'));
        });
    });
    describe('Actions Logic', () => {
        beforeEach(() => {
            window.localStorage.setItem('appointments', JSON.stringify([
                { id: 1, name: 'John Doe', status: 'confirmed', phone: '0991234567' }
            ]));

            window.localStorage.setItem('callbacks', JSON.stringify([
                { telefono: '0981112222', fecha: '2023-01-01', status: 'pendiente' }
            ]));
        });

        it('should cancel appointment', () => {
            window.confirm = () => true;
            window.cancelAppointment(1);

            const appointments = JSON.parse(window.localStorage.getItem('appointments'));
            assert.strictEqual(appointments[0].status, 'cancelled');
        });

        it('should mark callback as contacted', () => {
            window.markContacted('2023-01-01');

            const callbacks = JSON.parse(window.localStorage.getItem('callbacks'));
            assert.strictEqual(callbacks[0].status, 'contactado');
        });
    });
    describe('Availability Logic', () => {
        beforeEach(() => {
            window.localStorage.setItem('availability', JSON.stringify({
                '2023-01-01': ['10:00', '11:00']
            }));

            // Set up DOM needed for availability
            window.document.getElementById('newSlotTime').value = '12:00';

            // Re-render availability components to set selectedDate
            window.selectDate('2023-01-01');
        });

        it('should add time slot', () => {
            window.addTimeSlot();

            const availability = JSON.parse(window.localStorage.getItem('availability'));
            assert.deepStrictEqual(availability['2023-01-01'], ['10:00', '11:00', '12:00']);

            // It should also clear the input
            assert.strictEqual(window.document.getElementById('newSlotTime').value, '');
        });

        it('should not add duplicate time slot', () => {
            window.document.getElementById('newSlotTime').value = '10:00';
            window.addTimeSlot();

            const availability = JSON.parse(window.localStorage.getItem('availability'));
            assert.deepStrictEqual(availability['2023-01-01'], ['10:00', '11:00']);
        });

        it('should remove time slot', () => {
            window.removeTimeSlot('2023-01-01', '10:00');

            const availability = JSON.parse(window.localStorage.getItem('availability'));
            assert.deepStrictEqual(availability['2023-01-01'], ['11:00']);
        });
    });
});
