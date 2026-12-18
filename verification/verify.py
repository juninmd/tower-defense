from playwright.sync_api import sync_playwright, expect


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 800})

        # Navigate to the Vite dev server
        page.goto("http://localhost:5173")

        # Start menu should render
        expect(page.get_by_text("NEON DEFENSE")).to_be_visible()

        # Start the first wave
        page.get_by_text("INICIAR DEFESA").click()

        # HUD shows wave 1
        expect(page.get_by_text("W1")).to_be_visible()

        # Wait a bit for enemies to spawn
        page.wait_for_timeout(2000)

        # Take screenshot
        page.screenshot(path="verification/screenshot.png")

        browser.close()


if __name__ == "__main__":
    run()
