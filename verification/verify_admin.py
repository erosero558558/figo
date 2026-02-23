import json
from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # Debug console
    page.on("console", lambda msg: print(f"Console: {msg.text}"))
    page.on("pageerror", lambda err: print(f"Page Error: {err}"))

    # Navigate to admin page
    page.goto("http://localhost:8000/admin.html")

    # Inject malicious data into localStorage
    malicious_appointment = [{
        "id": 1,
        "name": "<script>alert('XSS')</script> Malicious User",
        "email": "hacker@example.com",
        "service": "consulta",
        "doctor": "rosero",
        "date": "2024-05-20",
        "time": "10:00",
        "price": "40",
        "phone": "+593999999999",
        "status": "confirmed"
    }]

    malicious_callback = [{
        "telefono": "<b onmouseover=alert(1)>+593999999999</b>",
        "preferencia": "ahora",
        "fecha": "2024-05-20T10:00:00.000Z",
        "status": "pendiente"
    }]

    malicious_review = [{
        "name": "Hacker <img src=x onerror=alert(1)>",
        "rating": 5,
        "text": "This is a <script>alert('review XSS')</script> test.",
        "date": "2024-05-20",
        "verified": True
    }]

    # Inject using evaluate args
    page.evaluate("""(data) => {
        localStorage.setItem('appointments', JSON.stringify(data.appointments));
        localStorage.setItem('callbacks', JSON.stringify(data.callbacks));
        localStorage.setItem('reviews', JSON.stringify(data.reviews));
    }""", {
        "appointments": malicious_appointment,
        "callbacks": malicious_callback,
        "reviews": malicious_review
    })

    # Setup dialog handler to catch XSS alerts
    dialog_triggered = False
    def handle_dialog(dialog):
        nonlocal dialog_triggered
        dialog_triggered = True
        print(f"Dialog triggered: {dialog.message}")
        dialog.dismiss()

    page.on("dialog", handle_dialog)

    # Login
    page.fill("#adminPassword", "admin123")
    page.click("button[type='submit']")

    # Wait for dashboard to load
    # If it fails, we will see console logs
    try:
        page.wait_for_selector("#adminDashboard", state="visible", timeout=5000)
    except Exception as e:
        print("Timeout waiting for dashboard. Taking screenshot of error state.")
        page.screenshot(path="verification/error_state.png")
        raise e

    # Verify Dashboard summary doesn't trigger XSS (it renders lists too)
    page.screenshot(path="verification/admin_dashboard.png")

    # Navigate to Appointments tab
    page.click("a[data-section='appointments']")
    page.wait_for_selector("#appointmentsTableBody tr")
    page.screenshot(path="verification/admin_appointments.png")

    # Navigate to Callbacks tab
    page.click("a[data-section='callbacks']")
    page.wait_for_selector("#callbacksGrid .callback-card")
    page.screenshot(path="verification/admin_callbacks.png")

    # Navigate to Reviews tab
    page.click("a[data-section='reviews']")
    page.wait_for_selector("#reviewsGrid .review-card-admin")
    page.screenshot(path="verification/admin_reviews.png")

    if dialog_triggered:
        print("FAILURE: XSS Alert triggered!")
        exit(1)
    else:
        print("SUCCESS: No XSS Alert triggered.")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
