import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:5000";
const artifactDir = path.resolve(
  process.env.E2E_ARTIFACT_DIR || path.join(os.tmpdir(), "pencraft-e2e")
);
fs.mkdirSync(artifactDir, { recursive: true });

const browserCandidates = [
  process.env.E2E_CHROMIUM_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const executablePath = browserCandidates.find((candidate) =>
  fs.existsSync(candidate)
);
if (!executablePath) {
  throw new Error("No Chrome/Edge executable found. Set E2E_CHROMIUM_PATH.");
}

const suffix = Date.now().toString(36);
const testerName = "Browser Tester";
const testerEmail = `pencraft.browser.${suffix}@example.com`;
const testerPassword = "BrowserPass2026!";
const articleTitle = `Notes from the browser garden ${suffix}`;
const revisedTitle = `${articleTitle} — revised`;
const articleContent = [
  "The first paragraph checks that a story written in the editor arrives on the reading page with its voice intact.",
  "The second paragraph confirms that blank lines become separate, comfortably spaced paragraphs for readers.",
].join("\n\n");

const diagnostics = {
  consoleErrors: [],
  consoleWarnings: [],
  pageErrors: [],
  badResponses: [],
  failedRequests: [],
};

const watchPage = (page, label) => {
  page.on("console", (message) => {
    if (message.type() === "error") {
      diagnostics.consoleErrors.push(`[${label}] ${message.text()}`);
    } else if (message.type() === "warning") {
      diagnostics.consoleWarnings.push(`[${label}] ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => {
    diagnostics.pageErrors.push(`[${label}] ${error.message}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      diagnostics.badResponses.push(
        `[${label}] ${response.status()} ${response.request().method()} ${response.url()}`
      );
    }
  });
  page.on("requestfailed", (request) => {
    diagnostics.failedRequests.push(
      `[${label}] ${request.method()} ${request.url()} ${request.failure()?.errorText || ""}`
    );
  });
};

const screenshot = async (page, name) => {
  // Walk the page so lazy images load, then return to the top. This also makes
  // sticky headers appear at their real top position in full-page captures.
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight * 0.75, 400);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => window.setTimeout(resolve, 45));
    }
    window.scrollTo(0, 0);
    await new Promise((resolve) => window.setTimeout(resolve, 180));
  });
  const filePath = path.join(artifactDir, name);
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`  screenshot: ${filePath}`);
};

const assertNoOverflow = async (page, label) => {
  const metrics = await page.evaluate(() => ({
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth
    ),
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.ok(
    metrics.scrollWidth <= metrics.clientWidth + 1,
    `${label} overflows horizontally (${metrics.scrollWidth}px > ${metrics.clientWidth}px)`
  );
};

const assertAccessibleNames = async (page, label) => {
  const issues = await page.evaluate(() => {
    const problems = [];
    const isVisible = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    const accessibleName = (element) =>
      (
        element.getAttribute("aria-label") ||
        element.getAttribute("title") ||
        element.textContent ||
        ""
      ).trim();

    for (const element of document.querySelectorAll("button, a[href]")) {
      if (!isVisible(element) || element.closest('[aria-hidden="true"]')) continue;
      if (!accessibleName(element)) {
        problems.push(
          `Unnamed ${element.tagName.toLowerCase()} (${element.outerHTML.slice(0, 90)})`
        );
      }
    }

    for (const image of document.images) {
      if (!image.hasAttribute("alt")) {
        problems.push(`Image missing alt attribute: ${image.outerHTML.slice(0, 90)}`);
      }
    }

    for (const input of document.querySelectorAll("input, textarea, select")) {
      if (input.type === "hidden") continue;
      const labelled =
        input.getAttribute("aria-label") ||
        input.getAttribute("aria-labelledby") ||
        (input.id &&
          document.querySelector(`label[for="${CSS.escape(input.id)}"]`)) ||
        input.closest("label");
      if (!labelled) {
        problems.push(`Unlabeled ${input.tagName.toLowerCase()}#${input.id || "(no id)"}`);
      }
    }

    return problems;
  });

  assert.deepEqual(issues, [], `${label} has accessibility naming issues`);
};

const verifyPage = async (page, label) => {
  await assertNoOverflow(page, label);
  await assertAccessibleNames(page, label);
};

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  console.log("Desktop workflow");
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const page = await desktopContext.newPage();
  watchPage(page, "desktop");

  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.getByRole("heading", { level: 1 }).waitFor();
  assert.match(await page.title(), /PenCraft/);
  const initialCards = await page.locator("#stories article").count();
  assert.ok(initialCards >= 5, `Expected at least 5 seeded stories, found ${initialCards}`);
  await verifyPage(page, "desktop home");
  await screenshot(page, "01-home-desktop.png");

  const navigationMetrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    return {
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
      loadMs: Math.round(nav.loadEventEnd),
      resources: resources.length,
      transferKB: Math.round(
        resources.reduce((sum, entry) => sum + (entry.transferSize || 0), 0) / 1024
      ),
    };
  });
  console.log("  navigation metrics:", JSON.stringify(navigationMetrics));

  const search = page.getByLabel("Search stories");
  await search.fill("beach");
  await page.waitForURL(/[?&]q=beach/);
  await page.waitForFunction(
    () => document.querySelectorAll("#stories article").length === 1
  );
  assert.match(
    await page.locator("#stories article h3").first().innerText(),
    /Spring beach cleaning/i
  );
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.waitForFunction(
    (count) => document.querySelectorAll("#stories article").length === count,
    initialCards
  );

  await page.locator("#stories article h3 a").first().click();
  await page.waitForURL(/\/article\/view\//);
  await page.locator("article h1").waitFor();
  assert.ok((await page.locator(".prose-editorial p").count()) >= 1);
  assert.equal(await page.locator("aside a[target='_blank']").count(), 3);
  await verifyPage(page, "public article desktop");
  await screenshot(page, "02-article-public-desktop.png");

  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Authors" })
    .click();
  await page.waitForURL(/\/authors$/);
  await page.locator("main a[href^='/authors/']:has(article)").first().waitFor();
  const authorCount = await page.locator("main a[href^='/authors/']:has(article)").count();
  assert.ok(authorCount >= 4, `Expected seeded authors, found ${authorCount}`);
  await verifyPage(page, "authors desktop");
  await screenshot(page, "03-authors-desktop.png");

  await page.locator("main a[href^='/authors/']:has(article)").first().click();
  await page.waitForURL(/\/authors\/[a-f0-9]{24}$/i);
  await page.locator("main h1").waitFor();
  await verifyPage(page, "author profile desktop");

  for (const route of ["/about", "/contact", "/privacy", "/terms"]) {
    await page.goto(`${baseURL}${route}`, { waitUntil: "networkidle" });
    await page.locator("main h1").waitFor();
    await verifyPage(page, `${route} desktop`);
  }

  await page.goto(`${baseURL}/page-that-does-not-exist`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("heading", { name: /couldn't find that page/i }).waitFor();
  await verifyPage(page, "404 desktop");

  console.log("Registration, publishing, editing, profile, and deletion");
  await page.goto(`${baseURL}/signup`, { waitUntil: "networkidle" });
  await page.getByLabel("Your name").fill(testerName);
  await page.getByLabel("Email address").fill(testerEmail);
  await page.getByLabel("Password", { exact: true }).fill(testerPassword);
  await page.getByLabel("Confirm password").fill(testerPassword);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await page.locator("header button[aria-haspopup='menu']").waitFor();
  assert.match(
    await page.locator("header button[aria-haspopup='menu']").innerText(),
    new RegExp(testerName)
  );

  await page.getByRole("link", { name: "Write", exact: true }).click();
  await page.waitForURL(/\/create$/);
  await page.getByLabel("Title").fill(articleTitle);
  await page
    .getByLabel("Summary")
    .fill("A short dispatch about testing a garden of words from a real browser.");
  await page.getByLabel("Story").fill(articleContent);
  await page
    .locator("#article-image")
    .setInputFiles(path.resolve("frontend/public/images/article4.png"));
  await page.waitForFunction(() =>
    document
      .querySelector('img[alt="Article cover preview"]')
      ?.getAttribute("src")
      ?.startsWith("/api/uploads/")
  );
  await verifyPage(page, "create story desktop");
  await screenshot(page, "04-create-story-desktop.png");

  await page.getByRole("button", { name: "Publish story" }).click();
  await page.waitForURL(/\/article\/view\/[a-f0-9]{24}$/i);
  await page.getByRole("heading", { level: 1, name: articleTitle }).waitFor();
  assert.equal(await page.locator(".prose-editorial p").count(), 2);
  assert.match(
    await page.locator("figure img").getAttribute("src"),
    /^\/api\/uploads\//
  );
  await verifyPage(page, "newly published article desktop");
  await screenshot(page, "05-article-owner-desktop.png");

  await page.getByRole("link", { name: "Edit story" }).click();
  await page.waitForURL(/\/article\/[a-f0-9]{24}\/edit$/i);
  await page.waitForFunction(
    (expected) => document.querySelector("#article-title")?.value === expected,
    articleTitle
  );
  await page.getByLabel("Title").fill(revisedTitle);
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.waitForURL(/\/article\/view\/[a-f0-9]{24}$/i);
  await page.getByRole("heading", { level: 1, name: revisedTitle }).waitFor();

  await page.locator("header button[aria-haspopup='menu']").click();
  await page.getByRole("menuitem", { name: "Dashboard" }).click();
  await page.waitForURL(/\/dashboard$/);
  await page
    .getByRole("heading", { name: /Good (morning|afternoon|evening), Browser\./i })
    .waitFor();
  await page.waitForFunction(
    (title) => document.body.textContent.includes(title),
    revisedTitle
  );
  const myStoriesCard = page
    .locator("section[aria-label='Journal overview'] > div")
    .filter({ hasText: "Your stories" });
  assert.match(await myStoriesCard.innerText(), /\b1\b/);
  await verifyPage(page, "dashboard desktop");
  await screenshot(page, "06-dashboard-desktop.png");

  await page
    .getByRole("navigation", { name: "Dashboard" })
    .getByRole("link", { name: "Your stories" })
    .click();
  await page.waitForURL(/\/dashboard\/articles$/);
  await page.getByRole("heading", { level: 1, name: "Your stories" }).waitFor();
  await page.locator("table").getByText(revisedTitle, { exact: true }).waitFor();
  await verifyPage(page, "story library desktop");
  await screenshot(page, "07-story-library-desktop.png");

  await page.getByRole("button", { name: `Delete ${revisedTitle}` }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /cannot be undone/i);
  await dialog.getByRole("button", { name: "Delete story" }).click();
  await page.getByRole("heading", { name: "Your shelf is waiting" }).waitFor();

  await page
    .getByRole("navigation", { name: "Dashboard" })
    .getByRole("link", { name: "Profile settings" })
    .click();
  await page.waitForURL(/\/dashboard\/profile$/);
  await page.waitForFunction(
    () => document.querySelector("#profile-name")?.value === "Browser Tester"
  );
  await page.getByLabel("Display name").fill("Browser Tester Updated");
  await page
    .getByLabel("Bio")
    .fill("Writing about small observations and browser-tested software.");
  await page
    .locator("#profile-photo")
    .setInputFiles(path.resolve("frontend/public/images/jota.png"));
  await page.waitForFunction(() =>
    document
      .querySelector('img[alt="Profile photo preview"]')
      ?.getAttribute("src")
      ?.startsWith("/api/uploads/")
  );
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Profile updated").waitFor();
  assert.match(
    await page.locator("header button[aria-haspopup='menu']").innerText(),
    /Browser Tester Updated/
  );
  await verifyPage(page, "profile settings desktop");
  await screenshot(page, "08-profile-desktop.png");

  await page.locator("header button[aria-haspopup='menu']").click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await page.locator("header button[aria-haspopup='menu']").waitFor({ state: "detached" });
  assert.equal(
    await page.evaluate(() => localStorage.getItem("pencraft.user")),
    null
  );

  await page.goto(`${baseURL}/contact`, { waitUntil: "networkidle" });
  await page.getByLabel("Your name").fill("Browser Tester Updated");
  await page.getByLabel("Email address").fill(testerEmail);
  await page.getByLabel("Subject", { exact: true }).fill("A note from the browser test");
  await page
    .getByLabel("Message")
    .fill("This contact message was submitted through the real interface and persisted locally.");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Message received").waitFor();
  await verifyPage(page, "contact desktop after submit");
  await screenshot(page, "09-contact-desktop.png");
  await desktopContext.close();

  console.log("Mobile and tablet workflow");
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobile = await mobileContext.newPage();
  watchPage(mobile, "mobile");

  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await mobile.locator("#stories article").first().waitFor();
  await verifyPage(mobile, "mobile home");
  await screenshot(mobile, "10-home-mobile.png");

  await mobile.getByRole("button", { name: "Open navigation menu" }).click();
  await mobile.locator("#mobile-nav").waitFor();
  await verifyPage(mobile, "mobile menu open");
  await screenshot(mobile, "11-menu-mobile.png");

  await mobile
    .locator("#mobile-nav")
    .getByRole("link", { name: "Log in" })
    .click();
  await mobile.waitForURL(/\/login$/);
  await mobile.getByLabel("Email address").fill(testerEmail);
  await mobile.getByLabel("Password", { exact: true }).fill(testerPassword);
  await mobile.getByRole("button", { name: "Sign in" }).click();
  await mobile.waitForURL((url) => url.pathname === "/");

  await mobile.getByRole("button", { name: "Open navigation menu" }).click();
  await mobile
    .locator("#mobile-nav")
    .getByRole("link", { name: "Dashboard", exact: true })
    .click();
  await mobile.waitForURL(/\/dashboard$/);
  await mobile
    .getByRole("heading", { name: /Good (morning|afternoon|evening), Browser\./i })
    .waitFor();
  await verifyPage(mobile, "mobile dashboard");
  await screenshot(mobile, "12-dashboard-mobile.png");

  await mobile.goto(`${baseURL}/create`, { waitUntil: "networkidle" });
  await mobile.locator("#article-title").waitFor();
  await verifyPage(mobile, "mobile story editor");
  await screenshot(mobile, "13-editor-mobile.png");

  await mobile.goto(`${baseURL}/dashboard/profile`, { waitUntil: "networkidle" });
  await mobile.locator("#profile-name").waitFor();
  await verifyPage(mobile, "mobile profile settings");

  await mobile.setViewportSize({ width: 820, height: 1180 });
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await mobile.locator("#stories article").first().waitFor();
  await verifyPage(mobile, "tablet home");
  await screenshot(mobile, "14-home-tablet.png");

  await mobile.goto(`${baseURL}/dashboard`, { waitUntil: "networkidle" });
  await mobile.getByRole("heading", { level: 1 }).waitFor();
  await verifyPage(mobile, "tablet dashboard");
  await screenshot(mobile, "15-dashboard-tablet.png");

  await mobileContext.close();
} finally {
  await browser.close();
}

console.log("\nDiagnostics:");
console.log(`  console errors: ${diagnostics.consoleErrors.length}`);
console.log(`  console warnings: ${diagnostics.consoleWarnings.length}`);
console.log(`  page errors: ${diagnostics.pageErrors.length}`);
console.log(`  failed requests: ${diagnostics.failedRequests.length}`);
console.log(`  HTTP >= 400 responses: ${diagnostics.badResponses.length}`);
if (diagnostics.consoleWarnings.length) {
  console.log("Warnings:", diagnostics.consoleWarnings);
}

assert.equal(diagnostics.consoleErrors.length, 0, diagnostics.consoleErrors.join("\n"));
assert.equal(diagnostics.pageErrors.length, 0, diagnostics.pageErrors.join("\n"));
assert.equal(diagnostics.failedRequests.length, 0, diagnostics.failedRequests.join("\n"));
assert.equal(diagnostics.badResponses.length, 0, diagnostics.badResponses.join("\n"));
console.log("E2E smoke workflow passed.");
