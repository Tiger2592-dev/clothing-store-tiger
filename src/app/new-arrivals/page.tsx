import { Suspense } from "react";
import ShopView from "@/components/shop/ShopView";

export const metadata = { title: "New arrivals" };

export default function NewArrivalsPage() {
  return (
    <Suspense>
      <ShopView title="New arrivals" />
    </Suspense>
  );
}
