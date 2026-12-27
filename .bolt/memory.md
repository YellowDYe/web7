# Project memory

## Product intent & audience

- Mexican business/e-commerce application with electronic invoicing (CFDI) capabilities.
- Target users: Mexican customers who need tax receipts/facturas; site must be fully in Spanish.
- Customer profile includes personal info, delivery address, billing info (Régimen Fiscal, RFC, Uso de CFDI), order history, and invoices.
- Weekly ordering model: orders are tied to weeks; a weekly order cutoff determines which weeks customers can order and which are blocked at payment.
- Kitchen tip ("Extra") system at checkout: optional tip (10/20/50 MXN or custom up to $500) added to the Mercado Pago charge; 100% goes to kitchen workers.

## Brand personality & voice

- Professional, tax-compliant tone; all user-facing text in Spanish (es-MX).
- No English in the UI; labels, validation messages, alerts, and tip flow must be translated.
- Tip feature emphasizes transparency: info tooltip ("100% va a los trabajadores de la cocina") and a clear warning showing the exact amount entered to avoid accidental extra zeros.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons. Avoid extra UI/icon packages.
- Profile "Edit" modal: Personal Information, Delivery Address, Billing Information.
- Uso de CFDI: mandatory dropdown with SAT codes + descriptions beneath "Régimen Fiscal"; filtered by regime, default "G03 - Gastos en general"; shown in profile read view under "Información de Facturación".
- Panel site settings: "Corte de pedidos" tab (day + time with minutes, next-cutoff preview). WooCommerce keeps its own separate cutoff with a note pointing to the website setting.
- Tip selector (planned): block in checkout with preset buttons ($0/$10/$20/$50) + "Otro monto" (max $500, 2 decimals, no negatives/letters), always-visible warning with the amount in large text, info tooltip accessible on tap for mobile, "Extra para la cocina" line in the order summary, removable before paying.
- Reuse existing form patterns, spacing, and component conventions already in the codebase.

## Decisions, constraints & rationale

- Backend stores Uso de CFDI per client and uses it for invoices; only the UI field was added.
- Weekly cutoff stored in site settings (default sábado 11:00), minute precision, separate from WooCommerce's, editable by admins only.
- Tip data flow (user-specified): `tipAmount` at top level of `order_snapshot` in `payment_quotes` (number or string, max 2 decimals, omit/0 if none); Mercado Pago charges cart total + tip ("Propina" as separate line item, quantity 1); full amount stored in `payment_quotes.amount`; webhook unchanged; DB validates payment ≥ cart + tip (tolerance $1), saves to `orders.tip_amount` and `invoices.tip_amount`; errors `amount_mismatch` / `invalid_tip` (negative or >2 decimals).
- Clients must never write `tip_amount` directly to tables from the browser — it's blocked and zeroed; tip only enters via `order_snapshot`.
- DB-side tip validation already implemented; remaining work: server-side tip validation in `mercado-pago-checkout`, tip selector UI, tip display in confirmation screen and confirmation email via `tip_amount` / `total_charged` (final_total stays tip-exclusive).
- Future CFDI invoices will not include the tip as a sale concept (not business income).
- Republish the site after settings changes for customers to see them.

## Open questions & assumptions

- Internal logs/comments may remain in English since customers never see them.
- Cutoff tab and tip flow need end-to-end testing (editing/saving cutoff, payment with/without tip, custom amounts, $500 limit, amount_mismatch cases).
- Placement pending user choice: tip selector in cart vs. "Revisar pedido" screen (plan recommends the latter); default state "Sin extra" recommended; UI name "Extra" vs "Propina para la cocina" pending confirmation (Mercado Pago line will read "Propina").