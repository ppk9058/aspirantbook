/**
 * Unit tests for OAuth error message mapping
 */

import test from "node:test"
import assert from "node:assert/strict"
import { mapOAuthErrorToMessage } from "@/lib/auth/oauth-error-messages"

test("mapOAuthErrorToMessage: returns null when errorCode is null", () => {
  assert.equal(mapOAuthErrorToMessage(null), null)
})

test("mapOAuthErrorToMessage: maps OAuthSignin to Google login failure message", () => {
  assert.equal(
    mapOAuthErrorToMessage("OAuthSignin"),
    "Google login failed. Please try again or use mobile number / email."
  )
})

test("mapOAuthErrorToMessage: maps OAuthCallback to Google login failure message", () => {
  assert.equal(
    mapOAuthErrorToMessage("OAuthCallback"),
    "Google login failed. Please try again or use mobile number / email."
  )
})

test("mapOAuthErrorToMessage: maps OAuthAccountNotLinked to Google login failure message", () => {
  assert.equal(
    mapOAuthErrorToMessage("OAuthAccountNotLinked"),
    "Google login failed. Please try again or use mobile number / email."
  )
})

test("mapOAuthErrorToMessage: maps Callback to Google login failure message", () => {
  assert.equal(
    mapOAuthErrorToMessage("Callback"),
    "Google login failed. Please try again or use mobile number / email."
  )
})

test("mapOAuthErrorToMessage: maps AccessDenied to access denied message", () => {
  assert.equal(
    mapOAuthErrorToMessage("AccessDenied"),
    "Access denied. Please use a different account or contact support."
  )
})

test("mapOAuthErrorToMessage: maps Configuration to temporarily unavailable message", () => {
  assert.equal(
    mapOAuthErrorToMessage("Configuration"),
    "Login is temporarily unavailable. Please try again later."
  )
})

test("mapOAuthErrorToMessage: returns generic message for unknown error codes", () => {
  assert.equal(mapOAuthErrorToMessage("UnknownError"), "Login failed. Please try again.")
})

test("mapOAuthErrorToMessage: returns generic message for script injection attempts", () => {
  assert.equal(
    mapOAuthErrorToMessage("<script>alert('xss')</script>"),
    "Login failed. Please try again."
  )
})

test("mapOAuthErrorToMessage: returns null for empty string", () => {
  assert.equal(mapOAuthErrorToMessage(""), null)
})
