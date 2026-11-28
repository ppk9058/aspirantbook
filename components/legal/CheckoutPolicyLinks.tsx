import Link from "next/link"

/**
 * Razorpay review requires the Terms and Refund policy to be reachable at the
 * exact point where money is taken. This renders the same three links on every
 * checkout surface (Pass, cart, course, test series, batch).
 */
export default function CheckoutPolicyLinks({
  className = "",
  prefix = "By continuing you agree to our",
}: {
  className?: string
  prefix?: string
}) {
  const linkClass = "font-semibold text-primary underline underline-offset-2"

  return (
    <p className={`text-[11px] leading-relaxed text-muted-foreground ${className}`}>
      {prefix}{" "}
      <Link href="/terms" className={linkClass}>
        Terms &amp; Conditions
      </Link>
      ,{" "}
      <Link href="/refund" className={linkClass}>
        Refund Policy
      </Link>{" "}
      and{" "}
      <Link href="/privacy" className={linkClass}>
        Privacy Policy
      </Link>
      .
    </p>
  )
}
