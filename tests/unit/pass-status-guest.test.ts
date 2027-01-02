import { describe, it } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import { shouldFetchPassStatus } from "@/lib/auth/pass-status-guard"

const ROOT = process.cwd()
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf-8")

describe("usePassStatus: guests never request the entitlement", () => {
  it("does not fetch while the session is still loading", () => {
    assert.equal(shouldFetchPassStatus("loading", undefined), false)
    assert.equal(shouldFetchPassStatus("loading", "user_1"), false)
  })

  it("does not fetch for an unauthenticated visitor", () => {
    assert.equal(shouldFetchPassStatus("unauthenticated", undefined), false)
    assert.equal(shouldFetchPassStatus("unauthenticated", null), false)
    // A stale id must not be trusted when the session says guest.
    assert.equal(shouldFetchPassStatus("unauthenticated", "user_1"), false)
  })

  it("does not fetch when an authenticated session has no user id yet", () => {
    assert.equal(shouldFetchPassStatus("authenticated", undefined), false)
    assert.equal(shouldFetchPassStatus("authenticated", null), false)
    assert.equal(shouldFetchPassStatus("authenticated", ""), false)
  })

  it("fetches once the user is authenticated and has an id", () => {
    assert.equal(shouldFetchPassStatus("authenticated", "user_1"), true)
  })

  it("the hook guards the request before calling load", () => {
    const hook = read("lib/auth/usePassStatus.ts")
    // The guard must be evaluated before the effect and must short-circuit the
    // request instead of relying on a 401 response.
    assert.match(hook, /shouldFetchPassStatus\(status, userId\)/)

    const effectIndex = hook.indexOf("useEffect(")
    assert.ok(effectIndex > -1, "hook must use an effect")

    const effect = hook.slice(effectIndex)
    const guardIndex = effect.indexOf("if (!shouldFetch)")
    const loadIndex = effect.indexOf("void load(signal)")
    assert.ok(guardIndex > -1, "the effect must branch on the guard")
    assert.ok(loadIndex > -1, "the effect must still load for signed-in users")
    assert.ok(
      guardIndex < loadIndex,
      "the guard must return before load() is called, so guests never hit the API"
    )
  })

  it("settles guests as not-loading with no error, so no 401 is surfaced", () => {
    const hook = read("lib/auth/usePassStatus.ts")
    assert.match(
      hook,
      /if \(!shouldFetch\) \{\s*setState\(\{ hasActivePass: false, isLoading: false, error: false \}\)/
    )
  })

  it("starts settled as a guest so server HTML never renders 'Checking access…'", () => {
    const hook = read("lib/auth/usePassStatus.ts")
    assert.match(
      hook,
      /useState<PassStatus>\(\{\s*hasActivePass: false,\s*isLoading: false,\s*error: false,?\s*\}\)/,
      "usePassStatus must initialize isLoading: false"
    )
    assert.match(
      hook,
      /if \(status === "loading"\) \{\s*setState\(\{ hasActivePass: false, isLoading: false, error: false \}\)\s*return/,
      "usePassStatus must keep the guest view while the session resolves"
    )
    assert.match(
      read("components/iet/IetClient.tsx"),
      /const passPending = passStatus\.isLoading \|\| passStatus\.error;/,
      "IetClient must not treat NextAuth's loading status as pass-pending in SSR"
    )
  })
})
