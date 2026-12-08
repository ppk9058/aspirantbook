import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { dynamic, GET } from "../../app/healthz/route";

test("healthz route is force-dynamic and returns 200 ok without DB or network IO", async () => {
  assert.equal(dynamic, "force-dynamic");

  const res = await GET();
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.equal(text, "ok");

  const src = fs.readFileSync(
    path.join(process.cwd(), "app/healthz/route.ts"),
    "utf-8"
  );
  assert.equal(/prisma|redis|s3|health-service/i.test(src), false);
});
