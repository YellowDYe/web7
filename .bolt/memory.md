# Project memory

## Product intent & audience

- Mexican business/e-commerce application with electronic invoicing (CFDI) capabilities.
- Target users: Mexican customers who need tax receipts/facturas; site must be fully in Spanish (es-MX).
- Customer profile includes personal info, delivery address, billing info (Régimen Fiscal, RFC, Uso de CFDI), order history, and invoices; invoices link by order number.
- Weekly ordering model: orders tied to weeks; a weekly cutoff determines which weeks are orderable/blocked at payment.
- Kitchen extra ("Extra") system: optional amount added to the Mercado Pago charge; 100% goes to kitchen workers.

## Brand personality & voice

- Professional, tax-compliant tone; all user-facing text in Spanish; internal logs/comments may stay in English.
- Hard rule: the word "propina" must never be visible to the customer anywhere — always "extra" (e.g. "Extra para la cocina"). Includes the Mercado Pago charge line, since clients see it on the payment screen, receipt, and Mercado Pago history.
- Tip flow emphasizes transparency: title "¿Gustas dar un extra?", subtitle noting the 100% goes to kitchen workers, accessible info tooltip (hover and tap for mobile), and a warning showing the exact amount entered.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons. Avoid extra UI/icon packages.
- Tip selector options: "Sin extra" (default), $10, $20, $50, "Otro monto" (max $500, 2 decimals, no negatives/letters; red error blocks payment). Yellow warning shows exact custom amount in large text.
- Tip selector placement (agreed via plan): always directly above the pay button. Desktop: inside the "Resumen" panel, above the green "Realiza tu pedido y paga" button, compact layout (buttons may wrap to two rows), tooltip opens inward; total updates immediately on selection. Mobile: above the total/pay bar at top of page, yellow warning adjacent to the button. Section must appear only once per viewport.
- "Extra para la cocina" line in order summary and total; payment screen notes the total includes the extra; responsive on phone and desktop.
- Profile "Edit" modal: Personal Information, Delivery Address, Billing Information. Uso de CFDI: mandatory dropdown with SAT codes below "Régimen Fiscal", filtered by regime, default "G03 - Gastos en general"; shown in read view under "Información de Facturación".
- Panel site settings: "Corte de pedidos" tab (day + time with minutes, next-cutoff preview). WooCommerce keeps its own cutoff with a note pointing to the website setting.
- Reuse existing form patterns, spacing, and component conventions.

## Decisions, constraints & rationale

- Backend stores Uso de CFDI per client; only the UI field was added.
- Weekly cutoff stored in site settings (default sábado 11:00), minute precision, separate from WooCommerce's, admin-only editing. Republish site after settings changes for customers to see them.
- Tip data flow: `tipAmount` at top level of `order_snapshot` in `payment_quotes` (number/string, max 2 decimals, omit/0 if none); Mercado Pago charges cart total + tip as a separate line item, qty 1; full amount in `payment_quotes.amount`; webhook unchanged; DB validates payment ≥ cart + tip (tolerance $1), saves to `orders.tip_amount` and `invoices.tip_amount`; errors `amount_mismatch` / `invalid_tip`.
- Clients must never write `tip_amount` directly to tables from the browser — blocked and zeroed; tip only enters via `order_snapshot`. Server re-validates the tip at checkout.
- Implemented: server-side tip validation in `mercado-pago-checkout`, tip selector UI, tip in confirmation screen and both confirmation emails via `tip_amount` / `total_charged` (final_total stays tip-exclusive). Fixed: post-payment order-creation path previously hardcoded tip to $0.
- Mercado Pago line-item rename DONE and live: new payments with an extra now show "Extra para la cocina" instead of "Propina" (payment service redeployed; verified site, emails, and DB are propina-free). Historical payments keep the old label (unchangeable). Internal DB fields (`tip_amount`) keep technical names — not customer-visible.
- Future CFDI invoices will not include the tip as a sale concept (not business income).

## Open questions & assumptions

- Tip selector relocation planned but not yet applied (user to switch to build mode); pending open question: on mobile, whether to keep the section above the top pay bar or move pay flow to page bottom (recommended: section above a pay button after order review).
- End-to-end testing still pending: no extra, preset ($20), custom with decimals (e.g. $35.50), $500 limit, amount_mismatch cases; verify Mercado Pago charges exact total and shows "Extra para la cocina", and orders/invoices show the tip. No test payment has been run for the rename yet — first live/test payment with an extra will confirm the new label. Remember to republish after changes.