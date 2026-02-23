const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Mock DOM environment
const mockDocument = {
    createElement: (tagName) => {
        if (tagName === 'div') {
            return {
                _textContent: '',
                set textContent(value) {
                    this._textContent = String(value);
                },
                get innerHTML() {
                    // Simulate browser behavior: innerHTML escapes &, <, and > but not " or ' for text content
                    return this._textContent
                        .replace(/&/g, "&amp;")
                        .replace(/</g, "&lt;")
                        .replace(/>/g, "&gt;");
                }
            };
        }
        return {};
    },
    addEventListener: () => {}, // Mock addEventListener
};

const mockWindow = {
    toggleChatbot: () => {},
    minimizeChatbot: () => {},
    handleChatKeypress: () => {},
    sendChatMessage: () => {},
    sendQuickMessage: () => {},
    console: console,
};

// Create a context for the script execution
const context = vm.createContext({
    document: mockDocument,
    window: mockWindow,
    console: console,
    fetch: () => {}, // Mock fetch
    setTimeout: setTimeout,
});

// Read the script file
const scriptPath = path.join(__dirname, '../script.js');
const scriptCode = fs.readFileSync(scriptPath, 'utf8');

// Execute the script in the context
vm.runInContext(scriptCode, context);

// Access the escapeHtml function from the context
// Depending on how script.js declares it, it might be directly on context or window
const escapeHtml = context.escapeHtml;

// Helper to define test cases
const testCases = [
    { input: 'Hello World', expected: 'Hello World', description: 'Standard alphanumeric string' },
    { input: '<script>alert(1)</script>', expected: '&lt;script&gt;alert(1)&lt;/script&gt;', description: 'XSS payload' },
    { input: 'Foo & Bar', expected: 'Foo &amp; Bar', description: 'String with ampersand' },
    { input: '"quoted string"', expected: '"quoted string"', description: 'String with double quotes' },
    { input: "'single quoted string'", expected: "'single quoted string'", description: 'String with single quotes' },
    { input: '', expected: '', description: 'Empty string' },
    { input: '<div>Bold</div>', expected: '&lt;div&gt;Bold&lt;/div&gt;', description: 'HTML tags' },
    { input: 123, expected: '123', description: 'Number input' },
];

test('escapeHtml Function Tests', async (t) => {
    for (const testCase of testCases) {
        await t.test(testCase.description, () => {
            const result = escapeHtml(testCase.input);
            assert.strictEqual(result, testCase.expected, `Failed for input: "${testCase.input}"`);
        });
    }
});
