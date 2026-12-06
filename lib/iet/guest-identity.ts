/**
 * Signed httpOnly cookie + IP HMAC identity helpers for IET guest access.
 * Never stores raw IPs. Reuses AUTH_SECRET / NEXTAUTH_SECRET and getClientIp (TRUST_PROXY).
 */
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getClientIp } from "@/lib/rate-limit";

export const IET_GUEST_COOKIE_NAME = "iet_guest_id";
export const IET_INSTALL_ID_HEADER = "x-iet-install-id";
const INSTALL_ID_RE = /^[a-zA-Z0-9_-]{8,128}$/;

function getSigningSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("[iet] AUTH_SECRET or NEXTAUTH_SECRET is required in production");
  }
  return "dev-only-iet-guest-signing-secret-do-not-use-in-prod";
}

export function hmacSha256(value: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(value).digest("hex");
}

export function signGuestToken(token: string): string {
  return `${token}.${hmacSha256(`guest_token:${token}`)}`;
}

export function verifySignedGuestToken(signedValue: string | undefined | null): string | null {
  if (!signedValue || typeof signedValue !== "string") return null;
  const dotIdx = signedValue.indexOf(".");
  if (dotIdx <= 0) return null;
  const token = signedValue.slice(0, dotIdx);
  const sig = signedValue.slice(dotIdx + 1);
  if (!/^[a-zA-Z0-9_-]{16,128}$/.test(token) || !/^[a-f0-9]{64}$/.test(sig)) {
    return null;
  }
  const expected = hmacSha256(`guest_token:${token}`);
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return token;
}

export interface GuestIdentity {
  guestKeyHash: string;
  ipHash: string;
  newCookieValueToSet: string | null;
  source: "cookie" | "install-id" | "new-cookie";
}

/**
 * Resolve guest identity from signed cookie or x-iet-install-id header (Expo app),
 * plus HMAC hash of client IP.
 */
export function resolveGuestIdentity(req: NextRequest): GuestIdentity {
  const clientIp = getClientIp(req);
  const ipHash = hmacSha256(`ip:${clientIp}`);

  const installId = req.headers.get(IET_INSTALL_ID_HEADER)?.trim();
  if (installId && INSTALL_ID_RE.test(installId)) {
    return {
      guestKeyHash: hmacSha256(`install:${installId}`),
      ipHash,
      newCookieValueToSet: null,
      source: "install-id",
    };
  }

  const rawCookie = req.cookies.get(IET_GUEST_COOKIE_NAME)?.value;
  const verifiedToken = verifySignedGuestToken(rawCookie);
  if (verifiedToken) {
    return {
      guestKeyHash: hmacSha256(`cookie:${verifiedToken}`),
      ipHash,
      newCookieValueToSet: null,
      source: "cookie",
    };
  }

  const freshToken = crypto.randomBytes(24).toString("hex");
  return {
    guestKeyHash: hmacSha256(`cookie:${freshToken}`),
    ipHash,
    newCookieValueToSet: signGuestToken(freshToken),
    source: "new-cookie",
  };
}

/**
 * Read existing guest key hash without minting a new cookie (used by /api/iet/claim).
 */
export function readExistingGuestKeyHash(req: NextRequest): string | null {
  const installId = req.headers.get(IET_INSTALL_ID_HEADER)?.trim();
  if (installId && INSTALL_ID_RE.test(installId)) {
    return hmacSha256(`install:${installId}`);
  }
  const rawCookie = req.cookies.get(IET_GUEST_COOKIE_NAME)?.value;
  const verifiedToken = verifySignedGuestToken(rawCookie);
  if (verifiedToken) {
    return hmacSha256(`cookie:${verifiedToken}`);
  }
  return null;
}

export function attachGuestCookie(res: NextResponse, signedValue: string): void {
  res.cookies.set(IET_GUEST_COOKIE_NAME, signedValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearGuestCookie(res: NextResponse): void {
  res.cookies.set(IET_GUEST_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
