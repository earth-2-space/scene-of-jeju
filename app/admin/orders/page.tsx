import type { Metadata } from "next";
import { OrderBoard } from "@/components/orders/order-board";

export const metadata: Metadata = { title: "주문 · 씬오브제주 어드민" };

export default function OrdersPage() {
  return <OrderBoard />;
}
