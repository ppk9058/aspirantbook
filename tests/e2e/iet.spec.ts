import dotenv from "dotenv";
dotenv.config({ path: ".env.test" });

import { test, expect, type BrowserContext } from "@playwright/test";
import { createActor, loginAs, PASSWORD, prisma } from "./test-series-e2e-helpers";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3045";
const NONCE = process.env.IET_LLM_MOCK_NONCE || "IET_NONCE_VERIFY_9911";

/**
 * Establish a NextAuth credentials session WITHOUT clearing existing cookies.
 * Used to simulate the return leg of a full-page Google OAuth redirect: the
 * guest cookie from /api/iet/eliminate must survive, and the next /iet load is
 * a fresh document with no React state.
 */
async function loginPreservingCookies(context: BrowserContext, email: string): Promise<void> {
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  const { csrfToken } = await csrfRes.json();
  const csrfCookies = csrfRes.headers.getSetCookie();
  const loginRes = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: csrfCookies.join("; "),
    },
    body: new URLSearchParams({ email, password: PASSWORD, csrfToken, json: "true" }),
    redirect: "manual",
  });
  const tokenCookie = loginRes.headers
    .getSetCookie()
    .find((c) => c.startsWith("authjs.session-token=") || c.startsWith("__Secure-authjs.session-token="));
  if (!tokenCookie) {
    throw new Error(`loginPreservingCookies: no session token (status ${loginRes.status})`);
  }
  const [cookieKeyVal] = tokenCookie.split(";");
  const [cookieName, tokenVal] = cookieKeyVal.split("=");
  await context.addCookies([
    {
      name: cookieName,
      value: tokenVal,
      domain: new URL(BASE).hostname,
      path: "/",
      httpOnly: true,
      secure: cookieName.startsWith("__Secure-"),
      sameSite: "Lax",
    },
  ]);
}

const SAMPLE_MCQ = `With reference to Indian Polity, consider:
(a) Always true statement
(b) May be true statement
(c) Never true statement
(d) 100% certain statement`;

test.describe("IET Elimination End-to-End", () => {
  const createdUserIds: string[] = [];

  test.beforeEach(async () => {
    // Clear guest quota for localhost IP so each test starts clean
    await prisma.ietGuestQuota.deleteMany({});
  });

  test.afterAll(async () => {
    if (createdUserIds.length > 0) {
      await prisma.ietRun.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
      await prisma.ietUserQuota.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
      await prisma.ietUsageDay.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
      await prisma.subscription.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }).catch(() => {});
    }
    await prisma.ietGuestQuota.deleteMany({}).catch(() => {});
  });

  test("(a)+(b) Guest sees NO nonce; after password login the claimed result shows WITHOUT a click (desktop 1280x800 & mobile 390x844)", async ({
    browser,
  }) => {
    const user = await createActor(`IET-CLAIM-${Date.now()}`, "FREE", "student");
    createdUserIds.push(user.id);

    // 1. Desktop 1280x800
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    // Empty state shows "Think like the examiner", no "Ready to analyze", and no Login button
    const emptyState = page.getByTestId("iet-empty-state");
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText("Think like the examiner");
    await expect(page.locator("body")).not.toContainText("Ready to analyze your MCQ");
    await expect(emptyState.getByRole("button", { name: /Log in/i })).toHaveCount(0);

    await page.getByLabel("MCQ Input").fill(SAMPLE_MCQ);

    const [elimRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
      page.getByRole("button", { name: /Eliminate Options/i }).click(),
    ]);
    const elimBody = await elimRes.text();
    expect(elimRes.status()).toBe(200);
    expect(elimBody).not.toContain(NONCE);
    const elimJson = JSON.parse(elimBody);
    expect(elimJson.locked).toBe(true);
    expect(elimJson.partial?.visible_options).toHaveLength(2);
    expect(elimJson.partial?.locked_count).toBe(2);
    expect(elimJson.recommended_answer).toBeUndefined();
    expect(elimJson.conclusion).toBeUndefined();
    expect(elimJson.statements).toBeUndefined();
    const guestRunId: string = elimJson.runId;
    expect(typeof guestRunId).toBe("string");

    // No popup modal opens automatically; inline partial + blur gate renders instead
    await expect(page.getByTestId("iet-guest-modal")).toHaveCount(0);
    const guestPartial = page.getByTestId("iet-guest-partial");
    await expect(guestPartial).toBeVisible();
    await expect(
      guestPartial.locator('[data-testid^="iet-guest-visible-option-"]')
    ).toHaveCount(2);
    await expect(page.getByTestId("iet-guest-blur-gate")).toBeVisible();
    const guestLock = page.getByTestId("iet-guest-lock");
    await expect(guestLock).toBeVisible();
    await expect(guestLock.getByTestId("iet-login-to-unlock")).toContainText(
      "Log in to see the full analysis"
    );
    await expect(page.locator("body")).not.toContainText(NONCE);

    // Click the inline Login button to open the AuthPanel modal
    await guestLock.getByTestId("iet-login-to-unlock").click();
    const dialog = page.getByTestId("mobile-auth-modal");
    await expect(dialog).toBeVisible({ timeout: 10_000 });

    // Step 4 observation: Google button visibility in /iet login modal
    const googleBtn = dialog.getByTestId("auth-google-button");
    await expect(googleBtn).toBeVisible();
    await page.screenshot({ path: "logs/iet-rebase/shots/iet-authpanel-modal.png", fullPage: false });

    // Switch to View B (email/password) via "Log in with Password"
    await dialog.getByRole("button", { name: "Log in with Password" }).click();
    await dialog.locator('input[type="email"]').fill(user.email);
    await dialog.locator('input[type="password"]').fill(PASSWORD);
    let claimedRunIdFromApi: string | null = null;
    const onClaimOrHistory = async (r: import("@playwright/test").Response) => {
      if (r.url().includes("/api/iet/claim") && r.request().method() === "POST") {
        const j = await r.json().catch(() => null);
        if (j?.claimed && j?.run?.id) claimedRunIdFromApi = j.run.id;
      } else if (r.url().includes("/api/iet/history") && r.request().method() === "GET") {
        const j = await r.json().catch(() => null);
        const match = Array.isArray(j?.runs) ? j.runs.find((x: any) => x?.id === guestRunId) : null;
        if (match?.id) claimedRunIdFromApi = match.id;
      }
    };
    page.on("response", onClaimOrHistory);
    await dialog.locator('button[type="submit"]').click();

    // REAL EXPECTATION: after password login, the claimed result is rendered
    // directly in the result view. No history click, no second action.
    await expect(page.getByTestId("iet-result-view")).toBeVisible({ timeout: 20_000 });
    page.off("response", onClaimOrHistory);
    expect(claimedRunIdFromApi).toBe(guestRunId);
    await expect(page.getByTestId("iet-result-view")).toContainText(NONCE);
    // P5: the question text is restored both in the result panel and in the
    // input box after the login redirect / claim.
    await expect(page.getByTestId("iet-question-text")).toContainText("Indian Polity");
    await expect(page.getByLabel("MCQ Input")).toHaveValue(SAMPLE_MCQ);
    // Claim counts as exactly 1 of 5 free MCQs.
    await expect(page.getByText(/Free:\s*1\/5\s*used/)).toBeVisible();
    await page.screenshot({ path: "logs/iet-rebase/shots/iet-claimed-password.png", fullPage: false });

    // 2. Mobile 390x844 check (tabbed UI)
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole("tab", { name: "Input" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Analysis" })).toBeVisible();
    await expect(page.getByTestId("iet-result-view")).toBeVisible();
    await expect(page.getByTestId("iet-result-view")).toContainText(NONCE);
    await page.screenshot({ path: "logs/iet-rebase/shots/iet-mobile-390x844.png", fullPage: false });

    await context.close();
  });

  test("(g) Google-style full redirect return: fresh /iet load after session shows claimed result + quota 1/5 (1280x800 & 390x844)", async ({
    browser,
  }) => {
    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      // The guest quota is per-IP + per-cookie; reset it so each viewport gets a
      // fresh guest run from the same localhost IP.
      await prisma.ietGuestQuota.deleteMany({});
      const user = await createActor(`IET-GRET-${viewport.width}-${Date.now()}`, "FREE", "student");
      createdUserIds.push(user.id);

      const context = await browser.newContext({ viewport });
      const page = await context.newPage();

      await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
      await page.getByLabel("MCQ Input").fill(SAMPLE_MCQ);
      const [elimRes] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
        page.getByRole("button", { name: /Eliminate Options/i }).click(),
      ]);
      const elimBodyG = await elimRes.text();
      expect(elimRes.status()).toBe(200);
      expect(elimBodyG).not.toContain(NONCE);
      const guestRunIdG: string = JSON.parse(elimBodyG).runId;
      await expect(page.getByTestId("iet-guest-lock")).toBeVisible();
      await expect(page.locator("body")).not.toContainText(NONCE);

      // Return leg of a real Google redirect: session cookie is established,
      // guest cookie kept, then a fresh full document load of /iet.
      await loginPreservingCookies(context, user.email);
      const claimPromiseG = page.waitForResponse(
        (r) => r.url().includes("/api/iet/claim") && r.request().method() === "POST"
      );
      await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
      const claimJsonG = await (await claimPromiseG).json();
      expect(claimJsonG.run?.id).toBe(guestRunIdG);

      await expect(page.getByTestId("iet-result-view")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("iet-result-view")).toContainText(NONCE);
      await expect(page.getByText(/Free:\s*1\/5\s*used/)).toBeVisible();
      await expect(page.getByText(/Free:\s*2\/5\s*used/)).toHaveCount(0);
      await page.screenshot({
        path: `logs/iet-rebase/shots/iet-google-return-${viewport.width}.png`,
        fullPage: false,
      });

      await context.close();
    }
  });

  test("(c) 6th run for non-Pass user opens Buy Pass flow", async ({ page }) => {
    const user = await createActor(`IET-FREE5-${Date.now()}`, "FREE", "student");
    createdUserIds.push(user.id);

    // Seed 5 already-used runs
    await prisma.ietUserQuota.create({
      data: { userId: user.id, usedCount: 5 },
    });

    await loginAs(page, user.email);
    await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    await expect(page.getByText(/Free:\s*5\/5\s*used/)).toBeVisible();
    await page.getByLabel("MCQ Input").fill(SAMPLE_MCQ);
    const elimBtnC = page.getByRole("button", { name: /Eliminate Options/i });
    await expect(elimBtnC).toBeEnabled();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
      elimBtnC.click(),
    ]);

    // Expect PassPurchaseModal to open
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10_000 });
  });

  test("(d) Pass user over daily cap is blocked with friendly message", async ({ page }) => {
    const user = await createActor(`IET-PASSCAP-${Date.now()}`, "FREE", "student");
    createdUserIds.push(user.id);

    await prisma.subscription.create({
      data: {
        userId: user.id,
        plan: "YEARLY",
        status: "ACTIVE",
        provider: "RAZORPAY",
        providerId: `sub_${user.id}`,
        startDate: new Date(Date.now() - 86_400_000),
        endDate: new Date(Date.now() + 86_400_000 * 30),
      },
    });

    const today = new Date().toISOString().slice(0, 10);
    await prisma.ietUsageDay.create({
      data: {
        id: `ietday_${user.id}_${today}`,
        userId: user.id,
        day: today,
        count: 50,
      },
    });

    await loginAs(page, user.email);
    await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    await expect(page.getByText(/Pass:\s*\d+\/\d+\s*today/)).toBeVisible();
    await page.getByLabel("MCQ Input").fill(SAMPLE_MCQ);
    const elimBtnD = page.getByRole("button", { name: /Eliminate Options/i });
    await expect(elimBtnD).toBeEnabled();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
      elimBtnD.click(),
    ]);

    await expect(
      page.getByRole("alert").filter({ hasText: /Daily limit reached, try tomorrow/i })
    ).toBeVisible();
  });

  test("(e) One user cannot read another user's run", async ({ page }) => {
    const owner = await createActor(`IET-OWNER-${Date.now()}`, "FREE", "owner");
    const other = await createActor(`IET-OTHER-${Date.now()}`, "FREE", "other");
    createdUserIds.push(owner.id, other.id);

    const run = await prisma.ietRun.create({
      data: {
        userId: owner.id,
        question: "Owner secret Q",
        options: ["A", "B", "C", "D"],
        resultJson: { recommended_answer: "b" },
        status: "completed",
      },
    });

    await loginAs(page, other.email);
    await page.goto(`${BASE}/iet`, { waitUntil: "domcontentloaded" });
    const status = await page.evaluate(async (runId) => {
      const res = await fetch(`/api/iet/runs/${runId}`);
      return res.status;
    }, run.id);

    expect(status).toBe(404);
  });

  test("(f) OTP login from /iet AuthPanel modal (View A) triggers auto-claim", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    await page.getByLabel("MCQ Input").fill(SAMPLE_MCQ);

    const [elimRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
      page.getByRole("button", { name: /Eliminate Options/i }).click(),
    ]);
    expect(elimRes.status()).toBe(200);
    const guestLock = page.getByTestId("iet-guest-lock");
    await expect(guestLock).toBeVisible();
    await guestLock.getByTestId("iet-login-to-unlock").click();

    let otpVerified = false;
    let claimCalled = false;

    await page.route("**/api/auth/csrf", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ csrfToken: "iet-otp-csrf" }),
      });
    });
    await page.route("**/api/auth/mobile-login", async (route) => {
      const body = route.request().postDataJSON();
      if (body.code) {
        otpVerified = true;
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            proof: "proof-iet-otp",
            email: "mobile_9876543210@aspirantbook.local",
            userId: "e2e-iet-otp-user",
            name: "E2E OTP User",
          }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          step: "otp",
          verificationId: "vid-iet-otp",
          expiresIn: 120,
          resendAfter: 30,
          devBypass: false,
        }),
      });
    });
    await page.route("**/api/auth/callback/mobile", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ url: "/iet" }),
      });
    });
    await page.route("**/api/auth/session", async (route) => {
      if (otpVerified) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            user: { id: "e2e-iet-otp-user", email: "mobile_9876543210@aspirantbook.local", role: "FREE" },
            expires: new Date(Date.now() + 86_400_000).toISOString(),
          }),
        });
        return;
      }
      await route.continue();
    });
    await page.route("**/api/iet/claim", async (route) => {
      claimCalled = true;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          claimed: true,
          run: {
            id: "run-otp-claimed",
            question: "With reference to Indian Polity, consider:",
            options: ["Always true statement", "May be true statement", "Never true statement", "100% certain statement"],
            result: {
              principle_used: ["IET-3: Extreme / Absolute Words"],
              framing_note: `Claimed after OTP [${NONCE}]`,
              per_option: [
                { option: "a", status: "eliminated", reason: `Eliminated [${NONCE}]`, rule_id: "IET-3" },
                { option: "b", status: "kept", reason: "No rule eliminates it.", rule_id: null },
                { option: "c", status: "eliminated", reason: "Extreme wording.", rule_id: "IET-3" },
                { option: "d", status: "eliminated", reason: "Absolute wording.", rule_id: "IET-3" },
              ],
              surviving_options: ["b"],
              recommended_answer: "b",
              confidence: "medium",
            },
          },
        }),
      });
    });

    const dialog = page.getByTestId("mobile-auth-modal");
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    await expect(dialog.getByTestId("auth-google-button")).toBeVisible();

    const phoneInput = dialog.locator('input[type="tel"]').first();
    await phoneInput.fill("9876543210");
    await dialog.getByRole("button", { name: /Get OTP/i }).click();

    const otpInputs = dialog.locator('input[type="tel"][maxlength="1"]');
    await expect(otpInputs).toHaveCount(6);
    for (let i = 0; i < 6; i += 1) {
      await otpInputs.nth(i).fill(String(i + 1));
    }

    await expect(page.getByTestId("iet-result-view")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("iet-result-view")).toContainText(NONCE);
    expect(claimCalled).toBe(true);
    await page.screenshot({ path: "logs/iet-rebase/shots/iet-claimed-otp.png", fullPage: false });

    await context.close();
  });

  test("(h) inline blur gate & logged-in empty state: 2 visible options, 44px Login CTA, no horizontal scroll (1280x800 & 390x844)", async ({
    browser,
  }) => {
    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await prisma.ietGuestQuota.deleteMany({});
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();

      await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
      await page.getByLabel("MCQ Input").fill(SAMPLE_MCQ);
      await page.getByRole("button", { name: /Eliminate Options/i }).click();

      await expect(page.getByTestId("iet-guest-modal")).toHaveCount(0);
      const guestPartial = page.getByTestId("iet-guest-partial");
      await expect(guestPartial).toBeVisible({ timeout: 15_000 });
      await expect(
        guestPartial.locator('[data-testid^="iet-guest-visible-option-"]')
      ).toHaveCount(2);

      const loginBtn = page.getByTestId("iet-login-to-unlock");
      await expect(loginBtn).toBeVisible();
      const loginBox = await loginBtn.boundingBox();
      expect(loginBox?.height ?? 0).toBeGreaterThanOrEqual(44);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await context.close();
    }

    // Logged-in empty state also shows "Think like the examiner" and no "Ready to analyze"
    const user = await createActor(`IET-EMPTY-${Date.now()}`, "FREE", "student");
    createdUserIds.push(user.id);
    const authCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const authPage = await authCtx.newPage();
    await loginAs(authPage, user.email);
    await authPage.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    const emptyState = authPage.getByTestId("iet-empty-state");
    await expect(emptyState).toBeVisible();
    await expect(emptyState).toContainText("Think like the examiner");
    await expect(authPage.locator("body")).not.toContainText("Ready to analyze your MCQ");
    await authCtx.close();
  });

  test("(i) NotebookLM probability UI: statement cards with highlight, option % bars, conclusion, calc collapsible (1280x800 & 390x844)", async ({
    browser,
  }) => {
    const user = await createActor(`IET-PROB-${Date.now()}`, "FREE", "student");
    createdUserIds.push(user.id);

    const aiSummitMcq = `With reference to the AI Impact Summit, consider the following statements:
1. Sutras: People, Planning, Progress
2. It is a legally binding framework.
3. It has seven Chakras.
Which of the statements given above is/are correct?
(a) 1 and 2 only
(b) 1 and 3 only
(c) 3 only
(d) 1, 2 and 3`;

    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await loginAs(page, user.email);
      await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });

      await page.getByLabel("MCQ Input").fill(aiSummitMcq);
      const elimBtnI = page.getByRole("button", { name: /Eliminate Options/i });
      await expect(elimBtnI).toBeEnabled();
      await elimBtnI.click();

      const resultView = page.getByTestId("iet-result-view");
      await expect(resultView).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("iet-header-strip")).toContainText("Best IET pick:");
      await expect(page.getByTestId("iet-statements-list")).toBeVisible();
      await expect(page.locator('[data-testid="iet-statements-list"] mark').first()).toContainText(
        "legally binding"
      );
      await expect(page.getByTestId("iet-options-list")).toBeVisible();
      await expect(page.getByTestId("iet-conclusion")).toBeVisible();

      const details = page.getByTestId("iet-calc-details");
      await expect(details).toBeVisible();
      await details.locator("summary").click();
      await expect(details).toHaveAttribute("open", "");

      // Verify % in "how calculated" table equals % in option bars
      for (const letter of ["a", "b", "c", "d"] as const) {
        const tablePct = (await page.getByTestId(`iet-calc-pct-${letter}`).innerText()).trim();
        const barPctText = await page.getByTestId(`iet-option-${letter}`).innerText();
        expect(barPctText).toContain(tablePct);
      }

      // Verify compact book CTA card under result
      const bookCta = page.getByTestId("iet-book-cta");
      await expect(bookCta).toBeVisible();
      await expect(bookCta).toContainText("Go deeper: the complete Elimination Technique Book");
      await expect(
        bookCta.locator('a[href="https://aspirantbook.com/books/upsc-elimination-technique"]').first()
      ).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await context.close();
    }
  });

  test("(j) Unstable statement badge and Too close to call indicator (1280x800 & 390x844)", async ({
    browser,
  }) => {
    const user = await createActor(`IET-V2-BADGE-${Date.now()}`, "FREE", "student");
    createdUserIds.push(user.id);

    const unstableMcq = `With reference to UNSTABLE_MOCK, consider the following statements:
1. It is a general concept.
2. It is a specific concept.
Which of the following is correct?
(a) 1 only
(b) 2 only
(c) Both 1 and 2
(d) Neither 1 nor 2`;

    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await loginAs(page, user.email);
      await page.goto(`${BASE}/iet`, { waitUntil: "networkidle" });

      await page.getByLabel("MCQ Input").fill(unstableMcq);
      const elimBtn = page.getByRole("button", { name: /Eliminate Options/i });
      await expect(elimBtn).toBeEnabled();
      await elimBtn.click();

      const resultView = page.getByTestId("iet-result-view");
      await expect(resultView).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("iet-too-close")).toContainText("Too close to call");
      await expect(page.getByTestId("iet-statement-1-unstable")).toContainText("Unstable");

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await context.close();
    }
  });

  test("(k) Get Pass banner on /iet (visible for guest, hidden for Pass user, /test-series unchanged)", async ({
    browser,
  }) => {
    // 1. Guest view: banner visible with new copy, old subtitle absent, /test-series unchanged
    const guestCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const guestPage = await guestCtx.newPage();

    await guestPage.goto(`${BASE}/test-series`, { waitUntil: "networkidle" });
    await expect(
      guestPage.getByText("Unlock All Exam Test Series with Pass")
    ).toBeVisible();

    await guestPage.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    const banner = guestPage.getByTestId("iet-pass-banner");
    await expect(banner).toBeVisible();
    await expect(banner).toContainText(
      "Get Pass and unlock the Intelligent Elimination Technique to practice"
    );
    await expect(banner).toContainText("Prelims majorly depends on 3 things:");
    await expect(guestPage.locator("body")).not.toContainText("32 PDF-synced");

    // Clicking Get Pass navigates/opens the same guest login/pass target as /test-series
    const getPassBtn = banner.getByRole("button", { name: /Get Pass/i });
    await expect(getPassBtn).toBeEnabled();
    await getPassBtn.click();
    await expect(guestPage).toHaveURL(/\/login|passPopup=1/, { timeout: 10_000 });
    await guestCtx.close();

    // 2. Active Pass holder: banner hidden on /iet
    const passUser = await createActor(`IET-PASS-BANNER-${Date.now()}`, "FREE", "student");
    createdUserIds.push(passUser.id);
    await prisma.subscription.create({
      data: {
        userId: passUser.id,
        plan: "YEARLY",
        status: "ACTIVE",
        provider: "RAZORPAY",
        providerId: `sub_${passUser.id}`,
        startDate: new Date(Date.now() - 86_400_000),
        endDate: new Date(Date.now() + 86_400_000 * 30),
      },
    });
    const passCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const passPage = await passCtx.newPage();
    await loginAs(passPage, passUser.email);
    await passPage.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    await expect(passPage.getByTestId("iet-pass-banner")).toBeHidden();
    await passCtx.close();
  });

  test("(l) exhausted guest shows 'Your free guest trial is used' + 'Think like the examiner' with NO blur gate", async ({
    browser,
  }) => {
    // 1. Fresh guest uses their 1 free MCQ -> sees 2 visible option cards + blur gate
    const ctx1 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page1 = await ctx1.newPage();
    await page1.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    await page1.getByLabel("MCQ Input").fill(SAMPLE_MCQ);
    await Promise.all([
      page1.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
      page1.getByRole("button", { name: /Eliminate Options/i }).click(),
    ]);
    await expect(page1.getByTestId("iet-guest-partial")).toBeVisible();
    await expect(page1.getByTestId("iet-guest-blur-gate")).toBeVisible();
    await ctx1.close();

    // 2. Second guest context from same IP (cookies cleared, IP quota exhausted) -> 403 GUEST_LIMIT_REACHED
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page2 = await ctx2.newPage();
    await page2.goto(`${BASE}/iet`, { waitUntil: "networkidle" });
    await page2.getByLabel("MCQ Input").fill(SAMPLE_MCQ);
    const [res2] = await Promise.all([
      page2.waitForResponse((r) => r.url().includes("/api/iet/eliminate") && r.request().method() === "POST"),
      page2.getByRole("button", { name: /Eliminate Options/i }).click(),
    ]);
    expect(res2.status()).toBe(403);
    const body2 = await res2.json();
    expect(body2.code).toBe("GUEST_LIMIT_REACHED");
    expect(body2.partial).toBeUndefined();

    const exhaustedCard = page2.getByTestId("iet-guest-exhausted");
    await expect(exhaustedCard).toBeVisible();
    await expect(exhaustedCard).toContainText("Your free guest trial is used");
    await expect(exhaustedCard).toContainText("Log in to get 5 free MCQ analyses.");
    await expect(exhaustedCard).toContainText("Think like the examiner");
    await expect(page2.getByTestId("iet-guest-blur-gate")).toHaveCount(0);
    await expect(page2.getByTestId("iet-guest-lock")).toHaveCount(0);

    const loginBtn = page2.getByTestId("iet-guest-exhausted-login");
    await expect(loginBtn).toBeVisible();
    await loginBtn.click();
    await expect(page2.getByTestId("mobile-auth-modal")).toBeVisible({ timeout: 10_000 });
    await ctx2.close();
  });
});
