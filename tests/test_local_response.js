const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Read the script file
const scriptPath = path.join(__dirname, '../script.js');
// Append code to expose internal variables/functions to the context/window
const scriptContent = fs.readFileSync(scriptPath, 'utf8') +
    ';\nwindow.getLocalResponse = getLocalResponse;\nwindow.localKnowledge = localKnowledge;';

// Mock DOM and Window
const window = {
    toggleChatbot: null,
    minimizeChatbot: null,
    handleChatKeypress: null,
    sendChatMessage: null,
    sendQuickMessage: null,
};

const document = {
    addEventListener: (event, callback) => {
        // We can ignore this or manually trigger it if needed
    },
    getElementById: (id) => ({
        classList: { add: () => {}, remove: () => {} },
        style: {},
        focus: () => {},
        value: '',
        appendChild: () => {},
        remove: () => {},
        scrollTop: 0,
        scrollHeight: 0
    }),
    createElement: (tag) => ({
        className: '',
        innerHTML: '',
        appendChild: () => {},
        remove: () => {},
        textContent: ''
    })
};

const console = {
    log: () => {}, // suppress logs
    error: global.console.error, // keep errors
    warn: global.console.warn
};

// Create a context
const context = vm.createContext({
    window,
    document,
    console,
    fetch: () => {}, // Mock fetch
    HTMLElement: class {}, // Mock HTMLElement
});

// Execute the script
try {
    vm.runInContext(scriptContent, context);
} catch (e) {
    console.error("Error loading script:", e);
    process.exit(1);
}

// Access the function and data
const getLocalResponse = context.window.getLocalResponse;
const localKnowledge = context.window.localKnowledge;

test('Local Response Logic', async (t) => {

    await t.test('Happy Path: Keywords return correct responses', () => {
        // Test 'hola'
        const holaResponse = getLocalResponse('hola');
        assert.ok(holaResponse.includes(localKnowledge['hola']), 'Should return greeting for "hola"');
        assert.ok(holaResponse.includes('offline'), 'Should include offline notice');

        // Test 'precio'
        const precioResponse = getLocalResponse('precio');
        assert.ok(precioResponse.includes(localKnowledge['precio']), 'Should return prices for "precio"');

        // Test 'cita'
        const citaResponse = getLocalResponse('cita');
        assert.ok(citaResponse.includes(localKnowledge['cita']), 'Should return appointment info for "cita"');
    });

    await t.test('Case Insensitivity', () => {
        // Test 'HOLA'
        const upperHola = getLocalResponse('HOLA');
        assert.ok(upperHola.includes(localKnowledge['hola']), 'Should handle uppercase input');

        // Test 'PrEcIo'
        const mixedPrecio = getLocalResponse('PrEcIo');
        assert.ok(mixedPrecio.includes(localKnowledge['precio']), 'Should handle mixed case input');
    });

    await t.test('Fallback / Default Response', () => {
        const fallbackMsg = 'Para más información:<br>📱 WhatsApp: +593 98 245 3672<br>📞 Tel: +593 98 245 3672';

        // Test unknown word
        const unknown = getLocalResponse('foobar');
        assert.strictEqual(unknown, fallbackMsg, 'Should return default message for unknown input');

        // Test sentence without keywords
        const sentence = getLocalResponse('quiero saber algo más');
        assert.strictEqual(sentence, fallbackMsg, 'Should return default message for sentence without keywords');
    });

    await t.test('Partial Matches', () => {
         // "precios" contains "precio"
         const plural = getLocalResponse('cuales son los precios');
         assert.ok(plural.includes(localKnowledge['precio']), 'Should match "precio" in "precios"');
    });

    await t.test('Edge Cases', () => {
        // Empty string
        const empty = getLocalResponse('');
        const fallbackMsg = 'Para más información:<br>📱 WhatsApp: +593 98 245 3672<br>📞 Tel: +593 98 245 3672';
        assert.strictEqual(empty, fallbackMsg, 'Should return default for empty string');

        // Special characters
        const special = getLocalResponse('!@#$%^&*()');
        assert.strictEqual(special, fallbackMsg, 'Should return default for special chars');
    });
});
