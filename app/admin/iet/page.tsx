import { redirect } from "next/navigation"
import { getCurrentUserContext } from "@/lib/auth/rbac"
import { getIetPricing } from "@/lib/iet/pricing"
import IetPricingClient from "@/components/admin/IetPricingClient"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "IET Pricing | Admin Portal",
}

export default async function AdminIetPricingPage() {
  const user = await getCurrentUserContext()
  if (!user.isAuthenticated || user.role !== "ADMIN") {
    redirect("/")
  }

  const pricing = await getIetPricing()

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <IetPricingClient
        initialPrice={pricing.price}
        initialOriginalPrice={pricing.originalPrice}
      />
    </div>
  )
}
