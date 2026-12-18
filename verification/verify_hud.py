from playwright.sync_api import sync_playwright, expect


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.goto("http://localhost:5173")

        # Wait for the start button and click it
        page.get_by_text("INICIAR DEFESA").click()
        page.wait_for_timeout(1000)

        # 1. Select HAWK (sniper tower)
        page.locator("button", has_text="HAWK").click()
        page.wait_for_timeout(500)

        # 2. Click on the map to place (safe spot away from the Serpent path)
        canvas = page.locator("canvas.cursor-crosshair")
        box = canvas.bounding_box()

        click_x = box["x"] + (900 / 1200) * box["width"]
        click_y = box["y"] + (400 / 800) * box["height"]

        page.mouse.click(click_x, click_y)
        page.wait_for_timeout(500)

        # 3. Click the placed tower again to select it
        page.mouse.click(click_x, click_y)
        page.wait_for_timeout(500)

        # 4. Verify the tower panel is visible
        expect(page.get_by_text("SELL").first).to_be_visible()
        expect(page.get_by_text("Target")).to_be_visible()

        # Check speed control in the top bar
        expect(page.get_by_title("Speed 1x (Space)")).to_be_visible()

        # Take screenshot
        page.screenshot(path="verification/hud_verification.png")

        browser.close()


if __name__ == "__main__":
    run()
