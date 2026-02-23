const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Read the script content
const scriptPath = path.resolve(__dirname, '../script.js');
const scriptContent = fs.readFileSync(scriptPath, 'utf8');

function setupContext() {
    const mockContainer = {
        classList: {
            add: (cls) => { mockContainer.classes.add(cls); },
            remove: (cls) => { mockContainer.classes.delete(cls); }
        },
        classes: new Set()
    };

    const mockNotification = {
        style: {
            display: ''
        }
    };

    const mockInput = {
        focus: () => { mockInput.focused = true; },
        focused: false,
        value: ''
    };

    const context = {
        document: {
            getElementById: (id) => {
                if (id === 'chatbotContainer') return mockContainer;
                if (id === 'chatNotification') return mockNotification;
                if (id === 'chatInput') return mockInput;
                if (id === 'chatMessages') return { appendChild: () => {}, scrollTop: 0, scrollHeight: 100 };
                return null;
            },
            addEventListener: () => {},
            createElement: () => ({
                style: {},
                textContent: '',
                appendChild: () => {}
            })
        },
        window: {},
        console: { log: () => {}, error: () => {} },
        setTimeout: setTimeout,
        clearTimeout: clearTimeout,
        fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }),
        chatbotOpen: false,
        conversationHistory: [],
        // Mocking some other functions that might be called
        scrollBottom: () => {},
        addUserMessage: () => {},
        callKimiAPI: () => {}
    };

    context.window = context;
    vm.createContext(context);
    vm.runInContext(scriptContent, context);

    return { context, mockContainer, mockNotification, mockInput };
}

test('toggleChatbot opens the chatbot when it is closed', () => {
    const { context, mockContainer, mockNotification, mockInput } = setupContext();
    context.chatbotOpen = false;
    context.toggleChatbot();
    assert.strictEqual(context.chatbotOpen, true);
    assert.ok(mockContainer.classes.has('active'));
    assert.strictEqual(mockNotification.style.display, 'none');
    assert.ok(mockInput.focused);
});

test('toggleChatbot closes the chatbot when it is open', () => {
    const { context, mockContainer } = setupContext();
    context.chatbotOpen = true;
    context.toggleChatbot();
    assert.strictEqual(context.chatbotOpen, false);
    assert.ok(!mockContainer.classes.has('active'));
});

test('minimizeChatbot closes the chatbot', () => {
    const { context, mockContainer } = setupContext();
    context.chatbotOpen = true;
    context.minimizeChatbot();
    assert.strictEqual(context.chatbotOpen, false);
    assert.ok(!mockContainer.classes.has('active'));
});

test('handleChatKeypress sends message on Enter', () => {
    const { context } = setupContext();
    let messageSent = false;
    context.sendChatMessage = () => { messageSent = true; };

    context.handleChatKeypress({ key: 'Enter' });
    assert.ok(messageSent);
});

test('handleChatKeypress does nothing on other keys', () => {
    const { context } = setupContext();
    let messageSent = false;
    context.sendChatMessage = () => { messageSent = true; };

    context.handleChatKeypress({ key: 'A' });
    assert.ok(!messageSent);
});
