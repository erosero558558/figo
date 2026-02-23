// ========================================
// AUTHENTICATION
// ========================================
function checkAuth() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (isLoggedIn === 'true') {
        showDashboard();
    } else {
        showLogin();
    }
}

function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'flex';
    updateDate();
    loadDashboardData();
}

function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    showToast('Sesión cerrada correctamente', 'info');
    setTimeout(() => {
        location.reload();
    }, 1000);
}

// Login form logic will be initialized in init.js or handled here if DOM is ready
// But since we split files, we should put event listeners in init.js or a self-executing function if deferred.
// However, the original code had it in DOMContentLoaded.
// I will keep the functions here and let init.js handle the event listeners.
