import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

describe("Phase 7: Account, Settings, Search, and Pass Parity", () => {
  const appRoot = path.join(__dirname, "../src/app");

  it("all Phase 7 route files exist under src/app", () => {
    const requiredRoutes = [
      "(tabs)/profile.tsx",
      "profile.tsx",
      "settings.tsx",
      "search.tsx",
      "(tabs)/pass.tsx",
    ];

    for (const route of requiredRoutes) {
      const fullPath = path.join(appRoot, route);
      assert.equal(
        fs.existsSync(fullPath),
        true,
        `Route file missing: ${route}`
      );
    }
  });

  it("pass screen strictly implements Reader model with utm_source", () => {
    const passContent = fs.readFileSync(path.join(appRoot, "(tabs)/pass.tsx"), "utf8");
    const webLinksContent = fs.readFileSync(
      path.join(__dirname, "../src/lib/web-links.ts"),
      "utf8"
    );

    assert.equal(
      passContent.includes("openWebUrl(\"/pricing\""),
      true,
      "Pass screen must direct to in-app web browser for pricing (Reader Model)"
    );
    assert.equal(
      webLinksContent.includes("WebBrowser.openBrowserAsync"),
      true,
      "openWebUrl helper must open links via WebBrowser.openBrowserAsync"
    );
    assert.equal(
      webLinksContent.includes("utm_source=mobile_app"),
      true,
      "openWebUrl helper must append utm_source=mobile_app"
    );
  });

  it("global search connects to typed api.search and handles multi-type filters", () => {
    const searchContent = fs.readFileSync(path.join(appRoot, "search.tsx"), "utf8");
    assert.equal(
      searchContent.includes("api.search"),
      true,
      "Search screen must consume typed api.search"
    );
    assert.equal(
      searchContent.includes("filterType"),
      true,
      "Search screen must handle filterType categorization"
    );
  });

  it("profile and settings include session revocation and account deletion safeguards", () => {
    const profileContent = fs.readFileSync(path.join(appRoot, "(tabs)/profile.tsx"), "utf8");
    const settingsContent = fs.readFileSync(path.join(appRoot, "settings.tsx"), "utf8");

    assert.equal(
      profileContent.includes("deleteMe"),
      true,
      "Profile screen must support deleteMe API"
    );
    assert.equal(
      profileContent.includes("revokeSession"),
      true,
      "Profile screen must support remote device session revocation"
    );

    assert.equal(
      settingsContent.includes("logoutAll"),
      true,
      "Settings screen must support revoking all sessions"
    );
    assert.equal(
      settingsContent.includes("submitMobileDeletionRequest"),
      true,
      "Settings screen must support queue-backed account deletion request"
    );
  });
});
