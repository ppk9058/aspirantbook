/**
 * Tests for OAuth error handling on /login page
 * Verifies ?error= parameter mapping to user-facing messages
 */

import { test, expect } from "@playwright/test"

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000"

test.describe("Login OAuth Error Messages", () => {
  test("should show OAuthSignin error message", async ({ page }) => {
    await page.goto(`${BASE_URL}/login?error=OAuthSignin`)
    
    const errorMsg = page.locator('[data-testid="login-error-message"]')
    await expect(errorMsg).toBeVisible()
    await expect(errorMsg).toHaveText("Google login failed. Please try again or use mobile number / email.")
  })

  test("should show AccessDenied error message", async ({ page }) => {
    await page.goto(`${BASE_URL}/login?error=AccessDenied`)
    
    const errorMsg = page.locator('[data-testid="login-error-message"]')
    await expect(errorMsg).toBeVisible()
    await expect(errorMsg).toHaveText("Access denied. Please use a different account or contact support.")
  })

  test("should show Configuration error message", async ({ page }) => {
    await page.goto(`${BASE_URL}/login?error=Configuration`)
    
    const errorMsg = page.locator('[data-testid="login-error-message"]')
    await expect(errorMsg).toBeVisible()
    await expect(errorMsg).toHaveText("Login is temporarily unavailable. Please try again later.")
  })

  test("should not echo raw error param and show generic message for script injection attempt", async ({ page }) => {
    const nonce = `NONCE_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    await page.goto(`${BASE_URL}/login?error=<script>${nonce}</script>`)
    
    const errorMsg = page.locator('[data-testid="login-error-message"]')
    await expect(errorMsg).toBeVisible()
    await expect(errorMsg).toHaveText("Login failed. Please try again.")
    
    // Verify nonce does not appear in the error message itself
    const errorText = await errorMsg.textContent()
    expect(errorText).not.toContain(nonce)
    expect(errorText).not.toContain("<script>")
  })

  test("should not show error message when no error param", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    
    const errorMsg = page.locator('[data-testid="login-error-message"]')
    await expect(errorMsg).not.toBeVisible()
  })
})
