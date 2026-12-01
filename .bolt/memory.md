# Project memory

## Product intent & audience

- Mexican business/e-commerce application with electronic invoicing (CFDI) capabilities.
- Target users: Mexican customers who need tax receipts/facturas; site must be fully in Spanish.
- Customer profile includes personal info, delivery address, billing info (Régimen Fiscal, RFC, and now Uso de CFDI), order history, and invoices.

## Brand personality & voice

- Professional, tax-compliant tone; all user-facing text in Spanish (es-MX).
- No English should appear in the UI; edit/profile flows, validation messages, and alerts must be translated.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React icons. Avoid extra UI/icon packages.
- Profile "Edit" modal has sections: Personal Information, Delivery Address, Billing Information.
- CFDI usage rendered as a dropdown with SAT codes + descriptions (e.g., "G03 - Gastos en general"), placed alongside Régimen Fiscal.
- CFDI usage should display in the profile read view, not only in edit mode.
- Reuse existing form patterns and styling; keep consistent spacing and component conventions already in the codebase.

## Decisions, constraints & rationale

- The backend already stores Uso de CFDI per client and uses it when generating invoices; only the UI field is missing.
- All profile texts, sections, labels, help text, buttons ("Guardar cambios", "Cancelar"), and success/error messages must be in Spanish.
- Invoice generation must use the selected Uso de CFDI value.

## Open questions & assumptions

- Should Uso de CFDI be mandatory in billing info, or can it be left empty?
- Should a default value (e.g., "G03 - Gastos en general") be pre-selected, or should the user always choose?
- Should the dropdown show all SAT usages, or only those valid for the selected Régimen Fiscal (to reduce invoicing errors)?
- Assume full SAT Uso de CFDI catalog is available or needs to be added as a constant/dataset in the frontend.