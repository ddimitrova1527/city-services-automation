import { test, expect, Locator } from "@playwright/test";

test.describe("Login tests", () => {
  let emailInput: Locator;
  let passwordInput: Locator;
  let submitButton: Locator;

  test.beforeEach(async ({ page }) => {
    emailInput = page.getByTestId("cs-login-email").getByRole("textbox");
    passwordInput = page.getByTestId("cs-login-password").getByRole("textbox");
    submitButton = page.getByTestId("cs-login-submit");
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });

  // Go to login page
  test("open login page", async ({ page }) => {
    await page.goto("/login");

    // Expect a title to contain the text "City Services Portal".
    await expect(page).toHaveTitle("City Services Portal");
  });

  // Check the heading
  test("Check title", async ({ page }) => {
    await page.goto("/login");

    // Expect title to have a text "City Services Login".
    await expect(page.locator('h1[data-testid="cs-login-title"]')).toHaveText(
      /City Services Login/,
    );
  });

  test("login form is visible", async ({ page }) => {
    await page.goto("/login");

    // Expect all login elements are visible.
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  });

  test("login submit is accepted with valid user", async ({ page }) => {
    await page.goto("/login");

    await emailInput.fill("john@example.com");
    await passwordInput.fill("password123");
    await submitButton.click();

    // Expect user is redirected to the dashboard.
    await expect(page).toHaveURL("/dashboard");
  });

  test("login submit is rejected with empty email", async ({ page }) => {
    await page.goto("/login");

    await passwordInput.fill("password123");
    await submitButton.click();

    // Expect user is still on login page.
    await expect(page).toHaveURL("/login");
  });

  test("login submit is rejected with empty password", async ({ page }) => {
    await page.goto("/login");

    await emailInput.fill("john@example.com");
    await submitButton.click();

    // Expect user is still on login page.
    await expect(page).toHaveURL("/login");
  });

  test("login submit is rejected with empty email and password", async ({
    page,
  }) => {
    await page.goto("/login");

    await submitButton.click();

    // Expect user is still on login page.
    await expect(page).toHaveURL("/login");
  });

  test("login submit is rejected with incorrect email", async ({ page }) => {
    await page.goto("/login");

    await emailInput.fill("test@example.com");
    await submitButton.click();

    // Expect user is still on login page.
    await expect(page).toHaveURL("/login");
  });

  test("login submit is rejected with invalid password", async ({ page }) => {
    await page.goto("/login");

    await emailInput.fill("john@example.com");
    await passwordInput.fill("wrongpassword");
    await submitButton.click();

    // Expect user is still on login page.
    await expect(page).toHaveURL("/login");
  });

  test("login submit is rejected with wrong email format password", async ({
    page,
  }) => {
    await page.goto("/login");

    await emailInput.fill("johnexample.com");
    await passwordInput.fill("password123");
    await submitButton.click();

    // Expect user is still on login page.
    await expect(page).toHaveURL("/login");
  });
});
