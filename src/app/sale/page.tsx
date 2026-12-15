import { Suspense } from "react";
import ShopView from "@/components/shop/ShopView";

export const metadata = { title: "Sale" };

export default function SalePage() {
  return (
    <Suspense>
      <ShopView title="Sale" preset={{ onSale: true }} />
    </Suspense>
  );
}
