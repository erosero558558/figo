from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto("http://localhost:8000")

    # Wait for the page to load
    page.wait_for_load_state("networkidle")

    # Check if script.js is loaded and working
    is_defined = page.evaluate("typeof window.toggleChatbot !== 'undefined'")
    print(f"toggleChatbot is defined: {is_defined}")

    if not is_defined:
        print("Error: script.js might not be loaded correctly.")
        browser.close()
        return

    # Interact with chatbot
    page.click(".chatbot-toggle")
    page.wait_for_selector("#chatbotContainer.active")
    page.fill("#chatInput", "Hola")
    page.click("button[aria-label='Enviar']")
    page.wait_for_selector(".chat-message.bot", timeout=5000)

    page.screenshot(path="verification/chatbot_verification.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
