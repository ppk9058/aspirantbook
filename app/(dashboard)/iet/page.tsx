import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getIetPricing } from "@/lib/iet/pricing";
import IetClient from "@/components/iet/IetClient";
import { adaptStaticPageSeo } from "@/lib/seo/adapters/static-pages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = adaptStaticPageSeo({
  title: "Elimination Techniques (IET) | AspirantBook",
  description:
    "Eliminate incorrect UPSC Prelims MCQ options using Intelligent Elimination Technique (IET) guidelines.",
  canonicalPath: "/iet",
  titleAbsolute: true,
}).metadata;

export default async function IetPage() {
  const [pricing, session] = await Promise.all([getIetPricing(), auth()]);
  let hasIetPurchase = false;
  if (session?.user?.id) {
    const purchase = await prisma.itemPurchase.findUnique({
      where: {
        userId_itemType_itemId: {
          userId: session.user.id,
          itemType: "iet",
          itemId: "iet",
        },
      },
      select: { id: true },
    });
    hasIetPurchase = Boolean(purchase);
  }

  return (
    <IetClient
      pricing={{ price: pricing.price, originalPrice: pricing.originalPrice }}
      initialHasIetPurchase={hasIetPurchase}
    />
  );
}
