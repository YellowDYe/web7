# Project memory

## Product intent & audience

- Mexican business/e-commerce application with electronic invoicing (CFDI) capabilities.
- Target users: Mexican customers who need tax receipts/facturas; site must be fully in Spanish.
- Customer profile includes personal info, delivery address, billing info (Régimen Fiscal, RFC, Uso de CFDI), order history, and invoices.
- Weekly ordering model: orders are tied to weeks; a weekly order cutoff determines which weeks customers can order and which are blocked at payment.

## Brand personality & voice

- Professional, tax-compliant tone; all user-facing text in Spanish (es-MX).
- No English should appear in the UI; edit/profile flows, validation messages, and alerts must be translated.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons. Avoid extra UI/icon packages.
- Profile "Edit" modal has sections: Personal Information, Delivery Address, Billing Information.
- Uso de CFDI: mandatory dropdown with SAT codes + descriptions, placed directly beneath "Régimen Fiscal"; filtered by selected regime, default "G03 - Gastos en general" with fallback to first valid usage.
- Uso de CFDI displays in profile read view under "Información de Facturación", not only in edit mode.
- Panel site settings now include a "Corte de pedidos" tab (next to "Notificaciones"): day + time picker with minutes (e.g. 11:30), plus a preview of the next cutoff and explanation that later orders shift to the next week.
- WooCommerce settings screen shows a note pointing to where the website cutoff is changed; WooCommerce keeps its own separate cutoff.
- Reuse existing form patterns and styling; keep consistent spacing and component conventions already in the codebase.

## Decisions, constraints & rationale

- Backend already stores Uso de CFDI per client and uses it when generating invoices; only the UI field was missing. Catalog/regime data reused — no new dataset.
- Invoice generation must use the selected Uso de CFDI value.
- Weekly cutoff is stored in site settings (default sábado 11:00, matching previous hardcoded value), separate from WooCommerce's own cutoff (explicit user choice: keep them independent).
- Cutoff with minute precision (user requirement); used by the site to determine orderable weeks and to block payment on closed weeks.
- Cutoff editable by admins only.
- All profile texts, labels, buttons ("Guardar cambios", "Cancelar", "Guardando..."), and success/error messages must be in Spanish.
- Republish the site after settings changes for customers to see them.

## Open questions & assumptions

- Internal logs/comments may remain in English since customers never see them.
- Cutoff tab built but not yet verified on screen; test editing/saving the cutoff and confirm the orders page shows correct weeks after republish.