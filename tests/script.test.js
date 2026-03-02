/**
 * @jest-environment jsdom
 */
const fs = require('fs');
const path = require('path');

// Mock DOM
document.body.innerHTML = `
  <div id="chatbotContainer"></div>
  <div id="chatNotification"></div>
  <input id="chatInput" />
  <div id="chatMessages"></div>
`;

// Load script.js
const scriptPath = path.resolve(__dirname, '../script.js');
const scriptCode = fs.readFileSync(scriptPath, 'utf8');

// We evaluate script code
eval(scriptCode);

describe('callKimiAPI Error Handling', () => {
    beforeEach(() => {
        // Mock fetch globally
        global.fetch = jest.fn();

        // Clear DOM and conversation history
        document.getElementById('chatMessages').innerHTML = '';
        conversationHistory = [];

        // Spy on console methods
        jest.spyOn(console, 'error').mockImplementation(() => {});
        jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should catch fetch errors, log them, and use local response', async () => {
        // Arrange
        const mockError = new Error('Network failure');
        global.fetch.mockRejectedValue(mockError);

        const testMessage = 'hola'; // 'hola' matches localKnowledge

        // Act
        await callKimiAPI(testMessage);

        // Assert
        expect(global.fetch).toHaveBeenCalledTimes(1);

        // Should log the error
        expect(console.error).toHaveBeenCalledWith('❌ Error:', mockError);

        // The typing indicator should be hidden (removed from DOM)
        const typingIndicator = document.getElementById('typing-indicator');
        expect(typingIndicator).toBeNull();

        // Should have called useLocalResponse and added the fallback message to DOM
        const chatMessages = document.getElementById('chatMessages').innerHTML;
        expect(chatMessages).toContain('¡Hola! Bienvenido a Piel en Armonía');
        expect(chatMessages).toContain('(Modo offline)');
    });
});
