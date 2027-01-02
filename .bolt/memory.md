# Project memory

## Product intent & audience

- Mexican business/e-commerce application with electronic invoicing (CFDI) capabilities.
- Target users: Mexican customers who need tax receipts/facturas; site must be fully in Spanish (es-MX).
- Customer profile includes personal info, delivery address, billing info (Régimen Fiscal, RFC, Uso de CFDI), order history, and invoices; invoices link by order number.
- Weekly ordering model: orders tied to weeks; a weekly cutoff determines which weeks are orderable/blocked at payment. Multi-week orders exist; only durations are 1, 2, and 4 weeks (confirmed). Protein-plan-only orders count as 1 week.
- Kitchen extra ("Extra") system: optional amount added to the Mercado Pago charge; 100% goes to kitchen workers.

## Brand personality & voice

- Professional, tax-compliant tone; all user-facing text in Spanish; internal logs/comments may stay in English.
- Hard rule: the word "propina" must never be visible to the customer anywhere — always "extra" (e.g. "Extra para la cocina"), including the Mercado Pago charge line.
- Tip flow emphasizes transparency: title "¿Gustas dar un extra?", subtitle noting the 100% goes to kitchen workers, accessible tooltip (hover + tap), warning showing the exact amount entered.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons. Avoid extra UI/icon packages.
- Tip selector options: "Sin extra" (default), three preset amounts (configurable per duration), "Otro monto" (per-duration max, 2 decimals, no negatives/letters; red error blocks payment). Yellow warning shows exact custom amount in large text.
- Tip selector placement: always directly above the pay button. Desktop: inside the "Resumen" panel, above the green "Realiza tu pedido y paga" button, compact layout, tooltip opens inward; total updates immediately on selection. Mobile: above the total/pay bar at top of page, yellow warning adjacent to the button. Section appears only once per viewport.
- "Extra para la cocina" line in order summary and total; payment screen notes the total includes the extra; responsive on phone and desktop.
- Profile "Edit" modal: Personal Information, Delivery Address, Billing Information. Uso de CFDI: mandatory dropdown with SAT codes below "Régimen Fiscal", filtered by regime, default "G03 - Gastos en general"; shown in read view under "Información de Facturación".
- Panel site settings: "Corte de pedidos" tab (day + time with minutes, next-cutoff preview). New "Extra para la cocina" tab BUILT: one box per duration (1/2/4 weeks), each with 3 configurable amounts + configurable "Otro monto" max, live customer-facing preview, numeric validation (invalid or above-max turns red and blocks save), admin-only.
- Reuse existing form patterns, spacing, and component conventions.

## Decisions, constraints & rationale

- Backend stores Uso de CFDI per client; only the UI field was added.
- Weekly cutoff stored in site settings (default sábado 11:00), minute precision, admin-only. Republish site after settings changes for customers to see them.
- Tip data flow: `tipAmount` at top level of `order_snapshot` in `payment_quotes`; Mercado Pago charges cart total + tip as a separate line item "Extra para la cocina" (qty 1); full amount in `payment_quotes.amount`; webhook unchanged; DB validates payment ≥ cart + tip ($1 tolerance), saves to `orders.tip_amount` and `invoices.tip_amount`; errors `amount_mismatch` / `invalid_tip`.
- Clients must never write `tip_amount` directly to tables — blocked and zeroed; tip only enters via `order_snapshot`. Server re-validates at checkout; presets are suggestions only, validation is amount-based (including per-duration max enforced server-side).
- Implemented: server-side tip validation, tip selector UI, tip in confirmation screen and both emails via `tip_amount` / `total_charged` (`final_total` stays tip-exclusive); post-payment order-creation tip bug fixed; Mercado Pago line rename to "Extra para la cocina" live; configurable per-duration presets + max in site settings built (server rejects extras above the configured max).
- Per-duration defaults: $10/$20/$50, $500 max — nothing changes for customers until edited; fallback defaults if config missing. Selector shows amounts matching the order's duration; protein-only uses 1-week amounts.
- Internal DB fields (`tip_amount`) keep technical names — not customer-visible.
- Future CFDI invoices will not include the tip as a sale concept (not business income).

## Open questions & assumptions

- Tip selector relocation (desktop/mobile placement per UX direction) planned but not yet applied; user to switch to build mode. Pending mobile decision: keep section above top pay bar or move pay flow to page bottom (recommended: section above a pay button after order review).
- End-to-end testing still pending: settings tab, no-extra, preset, custom with decimals (e.g. $35.50), per-duration max, amount_mismatch cases; verify Mercado Pago charges exact total with correct label and that orders/invoices show the tip; verify per-duration amounts on mobile/desktop. No test payment run yet.
- Remember to republish after changes (especially after saving new extra amounts) so customers see them.