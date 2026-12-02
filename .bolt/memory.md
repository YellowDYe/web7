# Project memory

## Product intent & audience

- Mexican business/e-commerce application with electronic invoicing (CFDI) capabilities.
- Target users: Mexican customers who need tax receipts/facturas; site must be fully in Spanish.
- Customer profile includes personal info, delivery address, billing info (Régimen Fiscal, RFC, Uso de CFDI), order history, and invoices.

## Brand personality & voice

- Professional, tax-compliant tone; all user-facing text in Spanish (es-MX).
- No English should appear in the UI; edit/profile flows, validation messages, and alerts must be translated.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons. Avoid extra UI/icon packages.
- Profile "Edit" modal has sections: Personal Information, Delivery Address, Billing Information.
- Uso de CFDI: mandatory dropdown with SAT codes + descriptions, placed directly beneath "Régimen Fiscal".
- Dropdown filtered by selected Régimen Fiscal — only corresponding usages shown; auto-adjusts when regime changes and current usage becomes invalid.
- Default selected value: "G03 - Gastos en general"; falls back to first valid usage if regime doesn't allow G03.
- Uso de CFDI displays in profile read view under "Información de Facturación", not only in edit mode.
- Reuse existing form patterns and styling; keep consistent spacing and component conventions already in the codebase.

## Decisions, constraints & rationale

- Backend already stores Uso de CFDI per client and uses it when generating invoices; only the UI field was missing.
- Catalog and regime-rule data already exist in the codebase and were reused — no new dataset needed.
- Uso de CFDI is mandatory in billing info (resolved: yes, from dropdown).
- A default value is pre-selected ("G03 - Gastos en general") with fallback to first valid usage (resolved: yes).
- Only usages corresponding to the selected Régimen Fiscal are shown to reduce invoicing errors (resolved: yes).
- All profile texts, sections, labels, help text, buttons ("Guardar cambios", "Cancelar", "Guardando..."), and success/error messages must be in Spanish.
- Invoice generation must use the selected Uso de CFDI value.

## Open questions & assumptions

- Internal logs/comments may remain in English since customers never see them.
- Verify in a test environment: edit and save a test profile, then republish so customers see changes.