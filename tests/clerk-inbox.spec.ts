import { expect, test, type Browser, type Page } from "@playwright/test";

const CITIZEN_EMAIL = "john@example.com";
const CLERK_EMAIL = "mary.clerk@city.gov";
const DEMO_PASSWORD = "password123";

function uniqueTitle(prefix: string): string {
  return `${prefix} ${Date.now().toString(36)}-${test.info().workerIndex}`;
}

async function loginAs(page: Page, role: "Citizen" | "Clerk"): Promise<void> {
  await page.goto("/login");
  await page
    .getByLabel("Email")
    .fill(role === "Citizen" ? CITIZEN_EMAIL : CLERK_EMAIL);
  await page.getByLabel("Password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Login", exact: true }).click();

  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page).toHaveURL(
    role === "Citizen" ? "/dashboard" : "/clerk/inbox",
  );
}

async function submitCitizenRequest(page: Page, title: string): Promise<void> {
  await loginAs(page, "Citizen");
  await page.getByRole("link", { name: "New Request" }).click();

  await page.getByRole("textbox", { name: "Title" }).fill(title);
  await page
    .getByRole("textbox", { name: "Description" })
    .fill("The lamp in front of no. 12 has been off for a week.");
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Roads & Infrastructure" }).click();
  await page.getByRole("button", { name: "Next" }).click();

  await page
    .getByRole("textbox", { name: "Street Address" })
    .fill("12 Main St");
  await page.getByRole("textbox", { name: "City" }).fill("Sofia");
  await page.getByRole("textbox", { name: "Postal Code" }).fill("1000");
  await page
    .getByRole("textbox", { name: "Location Description" })
    .fill("In front of the bakery");
  await page.getByRole("button", { name: "Next" }).click();

  await page.getByRole("textbox", { name: "Email" }).fill(CITIZEN_EMAIL);
  await page.getByRole("textbox", { name: "Phone" }).fill("+359888123456");
  await page.getByRole("button", { name: "Next" }).click();

  await page
    .getByRole("checkbox", { name: "I agree to the terms and conditions" })
    .check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Submit Request" }).click();

  await expect(page.getByTestId("cs-submit-success")).toContainText(
    "Your service request has been submitted successfully!",
  );
  await expect(page).toHaveURL("/citizen/requests");
}

async function openClerkInbox(
  browser: Browser,
): Promise<{ page: Page; close: () => Promise<void> }> {
  const context = await browser.newContext({
    baseURL: process.env.BASE_URL ?? "http://localhost:5173",
  });
  const page = await context.newPage();
  await loginAs(page, "Clerk");

  return {
    page,
    close: () => context.close(),
  };
}

test("Clerk Inbox lists a submitted request", async ({ page, browser }) => {
  const title = uniqueTitle("Clerk inbox list");
  let clerkPage: Page | undefined;
  let closeClerkContext: (() => Promise<void>) | undefined;

  try {
    await test.step("create a request as a citizen", async () => {
      await submitCitizenRequest(page, title);
    });

    await test.step("open the Clerk Inbox", async () => {
      const clerk = await openClerkInbox(browser);
      clerkPage = clerk.page;
      closeClerkContext = clerk.close;
    });

    await test.step("find the request in the list", async () => {
      await clerkPage!
        .getByRole("textbox", { name: "Search requests..." })
        .fill(title);
      const request = clerkPage!.getByRole("button", {
        name: new RegExp(title),
      });

      await expect(request).toHaveCount(1);
      await expect(request).toContainText("SUBMITTED");
    });
  } finally {
    await closeClerkContext?.();
  }
});

test("Clerk Inbox filters requests by Submitted status", async ({
  page,
  browser,
}) => {
  const title = uniqueTitle("Clerk inbox filter");
  let clerkPage: Page | undefined;
  let closeClerkContext: (() => Promise<void>) | undefined;

  try {
    await test.step("create a request as a citizen", async () => {
      await submitCitizenRequest(page, title);
    });

    await test.step("open the Clerk Inbox", async () => {
      const clerk = await openClerkInbox(browser);
      clerkPage = clerk.page;
      closeClerkContext = clerk.close;
    });

    await test.step("filter the list by Submitted status", async () => {
      await clerkPage!.getByRole("combobox").first().click();
      await clerkPage!
        .getByRole("option", { name: "Submitted", exact: true })
        .click();

      const requests = clerkPage!.getByRole("list").getByRole("button");
      const submittedRequests = requests.filter({ hasText: "SUBMITTED" });

      await expect(requests.first()).toBeVisible();
      await expect(submittedRequests).toHaveCount(await requests.count());
    });
  } finally {
    await closeClerkContext?.();
  }
});

test("Clerk Inbox opens a request", async ({ page, browser }) => {
  const title = uniqueTitle("Clerk inbox details");
  let clerkPage: Page | undefined;
  let closeClerkContext: (() => Promise<void>) | undefined;

  try {
    await test.step("create a request as a citizen", async () => {
      await submitCitizenRequest(page, title);
    });

    await test.step("open the Clerk Inbox", async () => {
      const clerk = await openClerkInbox(browser);
      clerkPage = clerk.page;
      closeClerkContext = clerk.close;
    });

    await test.step("open the request from the list", async () => {
      await clerkPage!
        .getByRole("textbox", { name: "Search requests..." })
        .fill(title);
      await clerkPage!.getByRole("button", { name: new RegExp(title) }).click();

      await expect(
        clerkPage!.getByRole("heading", { name: title, exact: true }),
      ).toBeVisible();
    });
  } finally {
    await closeClerkContext?.();
  }
});
