const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Load the script content
const scriptPath = path.join(__dirname, '..', 'admin.js');
const scriptContent = fs.readFileSync(scriptPath, 'utf8');

function setupEnvironment() {
    const dom = new JSDOM(`
        <!DOCTYPE html>
        <html>
        <head></head>
        <body>
            <div id="toastContainer"></div>
            <div id="loginScreen"></div>
            <div id="adminDashboard"></div>
        </body>
        </html>
    `, {
        url: 'http://localhost/',
        runScripts: 'dangerously',
        virtualConsole: new (require('jsdom').VirtualConsole)()
    });

    const window = dom.window;
    const document = window.document;

    // Execute the script within the context of the new JSDOM window
    const scriptEl = document.createElement('script');
    scriptEl.textContent = scriptContent;
    document.body.appendChild(scriptEl);

    return { window, document };
}

function runTests() {
    console.log('Running tests for showToast...');

    // Test 1: Default arguments (info toast without title)
    {
        const { window, document } = setupEnvironment();
        const container = document.getElementById('toastContainer');

        window.showToast('Default message test');

        const toasts = container.querySelectorAll('.toast');
        assert.strictEqual(toasts.length, 1, 'One toast should be created');

        const toast = toasts[0];
        assert.ok(toast.classList.contains('info'), 'Toast should have "info" class by default');

        const icon = toast.querySelector('.toast-icon');
        assert.ok(icon.classList.contains('fa-info-circle'), 'Toast icon should be info-circle');

        const title = toast.querySelector('.toast-title');
        assert.strictEqual(title.textContent, 'Información', 'Default title for info should be used');

        const message = toast.querySelector('.toast-message');
        assert.strictEqual(message.textContent, 'Default message test', 'Message should match input');

        console.log('✅ Default arguments test passed');
    }

    // Test 2: Success type with custom title
    {
        const { window, document } = setupEnvironment();
        const container = document.getElementById('toastContainer');

        window.showToast('Success message test', 'success', 'Success Title');

        const toasts = container.querySelectorAll('.toast');
        assert.strictEqual(toasts.length, 1, 'One toast should be created');

        const toast = toasts[0];
        assert.ok(toast.classList.contains('success'), 'Toast should have "success" class');

        const icon = toast.querySelector('.toast-icon');
        assert.ok(icon.classList.contains('fa-check-circle'), 'Toast icon should be check-circle');

        const title = toast.querySelector('.toast-title');
        assert.strictEqual(title.textContent, 'Success Title', 'Custom title should be used');

        console.log('✅ Success type with custom title test passed');
    }

    // Test 3: Error type without custom title
    {
        const { window, document } = setupEnvironment();
        const container = document.getElementById('toastContainer');

        window.showToast('Error message test', 'error');

        const toasts = container.querySelectorAll('.toast');
        assert.strictEqual(toasts.length, 1, 'One toast should be created');

        const toast = toasts[0];
        assert.ok(toast.classList.contains('error'), 'Toast should have "error" class');

        const icon = toast.querySelector('.toast-icon');
        assert.ok(icon.classList.contains('fa-times-circle'), 'Toast icon should be times-circle');

        const title = toast.querySelector('.toast-title');
        assert.strictEqual(title.textContent, 'Error', 'Default title for error should be used');

        console.log('✅ Error type without custom title test passed');
    }

    // Test 4: Warning type without custom title
    {
        const { window, document } = setupEnvironment();
        const container = document.getElementById('toastContainer');

        window.showToast('Warning message test', 'warning');

        const toasts = container.querySelectorAll('.toast');
        assert.strictEqual(toasts.length, 1, 'One toast should be created');

        const toast = toasts[0];
        assert.ok(toast.classList.contains('warning'), 'Toast should have "warning" class');

        const icon = toast.querySelector('.toast-icon');
        assert.ok(icon.classList.contains('fa-exclamation-circle'), 'Toast icon should be exclamation-circle');

        const title = toast.querySelector('.toast-title');
        assert.strictEqual(title.textContent, 'Advertencia', 'Default title for warning should be used');

        console.log('✅ Warning type without custom title test passed');
    }

    // Test 5: Multiple toasts
    {
        const { window, document } = setupEnvironment();
        const container = document.getElementById('toastContainer');

        window.showToast('Msg 1');
        window.showToast('Msg 2');

        const toasts = container.querySelectorAll('.toast');
        assert.strictEqual(toasts.length, 2, 'Multiple toasts should be created');

        console.log('✅ Multiple toasts test passed');
    }

    console.log('All tests passed! 🎉');
}

runTests();
