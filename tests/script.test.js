const fs = require('fs');
const path = require('path');

// Load script.js content
const scriptContent = fs.readFileSync(path.resolve(__dirname, '../script.js'), 'utf8');

describe('callKimiAPI', () => {
    let fetchMock;

    beforeAll(() => {
        // Evaluate the script in the JSDOM window context
        // This ensures top-level functions are attached to window
        window.eval(scriptContent);
    });

    beforeEach(() => {
        // Setup DOM
        document.body.innerHTML = `
            <div id="chatbotContainer"></div>
            <div id="chatNotification"></div>
            <div id="chatInput"></div>
            <div id="chatMessages"></div>
        `;

        // Mock console
        jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(console, 'error').mockImplementation(() => {});

        // Mock fetch
        fetchMock = jest.fn();
        global.fetch = fetchMock;

        // Reset conversation history
        window.conversationHistory = [];
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('should successfully call API and add bot message', async () => {
        // Mock successful response
        const mockResponse = {
            choices: [
                {
                    message: {
                        content: 'Hola, soy Kimi.'
                    }
                }
            ]
        };

        fetchMock.mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => mockResponse
        });

        // Call the function
        const message = 'Hola';
        await window.callKimiAPI(message);

        // Verify fetch arguments
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining('proxy.php'),
            expect.objectContaining({
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: expect.any(String)
            })
        );

        const body = JSON.parse(fetchMock.mock.calls[0][1].body);
        // System prompt is added, so length should be 2 (system + user)
        expect(body.messages).toHaveLength(2);
        expect(body.messages[1].content).toBe(message);

        // Verify message added to DOM
        const chatMessages = document.getElementById('chatMessages');
        expect(chatMessages.innerHTML).toContain('Hola, soy Kimi.');

        // Verify typing indicator is gone
        expect(document.getElementById('typing-indicator')).toBeNull();
    });

    test('should handle API error and fallback to local response', async () => {
        // Mock error response
        fetchMock.mockResolvedValue({
            ok: false,
            status: 500,
            text: async () => 'Internal Server Error'
        });

        const message = 'precio'; // "precio" triggers local knowledge
        await window.callKimiAPI(message);

        expect(console.log).toHaveBeenCalledWith('❌ Error:', 'Internal Server Error');

        // Verify fallback message (local knowledge for "precio")
        const chatMessages = document.getElementById('chatMessages');
        // The local knowledge for 'precio' contains "Precios:"
        expect(chatMessages.innerHTML).toContain('Precios:');
        expect(chatMessages.innerHTML).toContain('(Modo offline)');
    });

    test('should handle network error and fallback to local response', async () => {
        // Mock network error
        fetchMock.mockRejectedValue(new Error('Network Error'));

        const message = 'ubicacion'; // triggers local knowledge
        await window.callKimiAPI(message);

        expect(console.error).toHaveBeenCalledWith('❌ Error:', expect.any(Error));

        // Verify fallback message
        const chatMessages = document.getElementById('chatMessages');
        expect(chatMessages.innerHTML).toContain('Ubicación:');
    });

    test('should handle API response with error field and fallback', async () => {
         // Mock response with error field
         fetchMock.mockResolvedValue({
            ok: true,
            json: async () => ({ error: 'Rate limit exceeded' })
        });

        const message = 'acne';
        await window.callKimiAPI(message);

        expect(console.error).toHaveBeenCalledWith('❌ API Error:', 'Rate limit exceeded');

        const chatMessages = document.getElementById('chatMessages');
        expect(chatMessages.innerHTML).toContain('Tratamiento Acné:');
    });

    test('should use default local response when no local knowledge matches', async () => {
        fetchMock.mockRejectedValue(new Error('Network Error'));

        const message = 'xyz123'; // No match in localKnowledge
        await window.callKimiAPI(message);

        const chatMessages = document.getElementById('chatMessages');
        expect(chatMessages.innerHTML).toContain('Para más información:');
        expect(chatMessages.innerHTML).toContain('WhatsApp:');
    });
});
