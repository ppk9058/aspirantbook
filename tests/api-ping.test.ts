import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { GET, HEAD, dynamic, runtime } from "../app/api/ping/route";

const ROOT = path.resolve(__dirname, "..");

describe("/api/ping keep-alive route", () => {
  it("exports force-dynamic and nodejs runtime", () => {
    assert.equal(dynamic, "force-dynamic");
    assert.equal(runtime, "nodejs");
  });

  it("GET returns 200 with body 'ok' and Cache-Control: no-store", async () => {
    const res = GET();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(await res.text(), "ok");
  });

  it("HEAD returns 200 with empty body and Cache-Control: no-store", async () => {
    const res = HEAD();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(await res.text(), "");
  });

  it("has zero imports and no prisma/db/auth/lib references", () => {
    const source = fs.readFileSync(
      path.join(ROOT, "app/api/ping/route.ts"),
      "utf8",
    );
    assert.equal(/\bimport\b/.test(source), false, "route must have no imports");
    assert.equal(/\brequire\s*\(/.test(source), false, "route must have no require()");
    assert.equal(
      /\b(prisma|auth|db|lib)\b/i.test(source),
      false,
      "route must not reference prisma, auth, db, or lib",
    );
  });

  it("middleware /api matcher excludes /api/ping while keeping /api/health and other /api/* routes", () => {
    const middlewareSource = fs.readFileSync(
      path.join(ROOT, "middleware.ts"),
      "utf8",
    );
    const match = middlewareSource.match(/"(\/api\/\(\(\?!auth[^"]*\)\.\*\))"/);
    assert.ok(match, "expected /api/((?!auth...).*) matcher in middleware.ts");

    const apiMatcherRegex = new RegExp(`^${match[1]}$`);
    assert.equal(apiMatcherRegex.test("/api/ping"), false);
    assert.equal(apiMatcherRegex.test("/api/ping/"), false);

    assert.equal(apiMatcherRegex.test("/api/health"), true);
    assert.equal(apiMatcherRegex.test("/api/v1/courses"), true);
    assert.equal(apiMatcherRegex.test("/api/admin/users"), true);
    assert.equal(apiMatcherRegex.test("/api/ping-other"), true);
  });
});
