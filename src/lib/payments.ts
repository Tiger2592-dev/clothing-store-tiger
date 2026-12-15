/**
 * Payment placeholder.
 *
 * Replace `placeOrder` with a call to your payment provider, for example:
 *  - Stripe Checkout: create a Checkout Session in a server route (src/app/api/checkout/route.ts)
 *    with the cart lines, then redirect the shopper to session.url.
 *  - Paymob / Tap / HyperPay / PayPal: same idea — create the payment on the server, redirect or
 *    open the provider's widget, and confirm the order from the provider's webhook.
 * Never put secret payment keys in client code; keep them in environment variables on the server.
 */
export interface OrderInput {
  contact: { email: string; phone?: string };
  shipping: { name: string; address: string; city: string; country: string; postalCode?: string };
  lines: { id: string; qty: number; price: number }[];
  total: number;
}

export async function placeOrder(order: OrderInput): Promise<{ orderId: string }> {
  await new Promise((r) => setTimeout(r, 900)); // pretend to talk to a payment provider
  const orderId = `NV-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  try {
    sessionStorage.setItem("last-order", JSON.stringify({ orderId, ...order }));
  } catch {}
  return { orderId };
}
