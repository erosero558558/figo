from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        try:
            page.goto("http://localhost:8080/index.html")

            # Click chatbot toggle
            page.click(".chatbot-toggle")

            # Wait for container
            expect(page.locator("#chatbotContainer")).to_be_visible()

            # Type "hola"
            page.fill("#chatInput", "hola")
            page.press("#chatInput", "Enter")

            # Expect response
            # Note: The response might take a moment if it tries API first then fallback.
            # But "hola" is in local knowledge.
            # script.js tries callKimiAPI first. If it fails (no API key or network error), it calls useLocalResponse.
            # In this environment, API call will fail or be slow?
            # CONFIG has an API key but maybe network is blocked or key is invalid/rate limited.
            # If callKimiAPI fails, it calls useLocalResponse.
            # We expect useLocalResponse to be called.

            expect(page.locator(".chat-message.bot >> text=Bienvenido")).to_be_visible(timeout=10000)

            page.screenshot(path="verification.png")
            print("Verification successful!")

        except Exception as e:
            print(f"Verification failed: {e}")
            page.screenshot(path="verification_failure.png")
            raise e
        finally:
            browser.close()

if __name__ == "__main__":
    run()
