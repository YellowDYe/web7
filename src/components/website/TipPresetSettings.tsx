import React, { useEffect, useMemo, useState } from 'react';
import { HandHeart, Eye } from 'lucide-react';
import {
  TIP_DURATIONS,
  TIP_MAX_LIMIT,
  TipDuration,
  TipTier,
  resolveTipTier,
} from '../../utils/tipPresets';

interface Props {
  value: unknown;
  onChange: (duration: TipDuration, tier: TipTier) => void;
  onValidityChange: (isValid: boolean) => void;
}

interface TierDraft {
  presets: string[];
  max: string;
}

const MONEY_RE = /^\d+(\.\d{1,2})?$/;
const DURATION_LABEL: Record<TipDuration, string> = {
  '1': 'Pedidos de 1 semana',
  '2': 'Pedidos de 2 semanas',
  '4': 'Pedidos de 4 semanas',
};

const toDraft = (tier: TipTier): TierDraft => ({
  presets: tier.presets.map(String),
  max: String(tier.max),
});

const parseAmount = (text: string): number | null => {
  const t = text.trim();
  if (!MONEY_RE.test(t)) return null;
  const n = Number(t);
  return n > 0 && n <= TIP_MAX_LIMIT ? n : null;
};

const validateDraft = (draft: TierDraft) => {
  const max = parseAmount(draft.max);
  const maxError = max === null ? `Ingresa un monto entre $0.01 y $${TIP_MAX_LIMIT.toLocaleString('es-MX')}, con maximo 2 decimales.` : null;
  const presetErrors = draft.presets.map((p) => {
    const n = parseAmount(p);
    if (n === null) return 'Monto invalido.';
    if (max !== null && n > max) return 'No puede ser mayor al maximo.';
    return null;
  });
  const valid = !maxError && presetErrors.every((e) => e === null);
  return {
    maxError,
    presetErrors,
    tier: valid ? { presets: draft.presets.map((p) => Number(p.trim())), max: max as number } : null,
  };
};

export const TipPresetSettings: React.FC<Props> = ({ value, onChange, onValidityChange }) => {
  const [drafts, setDrafts] = useState<Record<TipDuration, TierDraft>>(() => ({
    '1': toDraft(resolveTipTier(value, 1)),
    '2': toDraft(resolveTipTier(value, 2)),
    '4': toDraft(resolveTipTier(value, 4)),
  }));

  const results = useMemo(
    () => Object.fromEntries(TIP_DURATIONS.map((d) => [d, validateDraft(drafts[d])])) as Record<TipDuration, ReturnType<typeof validateDraft>>,
    [drafts]
  );
  const allValid = TIP_DURATIONS.every((d) => results[d].tier !== null);

  useEffect(() => {
    onValidityChange(allValid);
  }, [allValid, onValidityChange]);

  useEffect(() => () => onValidityChange(true), [onValidityChange]);

  const update = (duration: TipDuration, next: TierDraft) => {
    setDrafts((prev) => ({ ...prev, [duration]: next }));
    const { tier } = validateDraft(next);
    if (tier) onChange(duration, tier);
  };

  const inputClass = (hasError: boolean) =>
    `w-full pl-7 pr-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 ${
      hasError ? 'border-red-400 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-500'
    }`;

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <HandHeart className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Montos del extra para la cocina</h4>
            <p className="text-xs text-blue-700 mt-1">
              Define los 3 montos rapidos que el cliente ve al pagar y el maximo permitido en "Otro monto".
              Cada duracion de pedido puede tener montos distintos. Los cambios se reflejan en el sitio despues de
              guardar y volver a publicar.
            </p>
          </div>
        </div>
      </div>

      {TIP_DURATIONS.map((duration) => {
        const draft = drafts[duration];
        const { maxError, presetErrors, tier } = results[duration];
        return (
          <div key={duration} className="border border-gray-200 rounded-lg p-4 space-y-4">
            <h4 className="text-sm font-semibold text-gray-900">{DURATION_LABEL[duration]}</h4>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {draft.presets.map((preset, i) => (
                <div key={i}>
                  <label htmlFor={`tip_${duration}_${i}`} className="block text-sm font-medium text-gray-700 mb-1">
                    Monto {i + 1}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">$</span>
                    <input
                      id={`tip_${duration}_${i}`}
                      type="text"
                      inputMode="decimal"
                      value={preset}
                      onChange={(e) => {
                        const presets = [...draft.presets];
                        presets[i] = e.target.value.replace(',', '.');
                        update(duration, { ...draft, presets });
                      }}
                      className={inputClass(!!presetErrors[i])}
                    />
                  </div>
                  {presetErrors[i] && <p className="mt-1 text-xs text-red-600">{presetErrors[i]}</p>}
                </div>
              ))}
              <div>
                <label htmlFor={`tip_${duration}_max`} className="block text-sm font-medium text-gray-700 mb-1">
                  Maximo "Otro monto"
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">$</span>
                  <input
                    id={`tip_${duration}_max`}
                    type="text"
                    inputMode="decimal"
                    value={draft.max}
                    onChange={(e) => update(duration, { ...draft, max: e.target.value.replace(',', '.') })}
                    className={inputClass(!!maxError)}
                  />
                </div>
              </div>
            </div>
            {maxError && <p className="text-xs text-red-600">{maxError}</p>}

            {tier && (
              <div className="flex flex-wrap items-center gap-2 bg-gray-50 rounded-md p-3">
                <Eye className="w-4 h-4 text-gray-400 mr-1" />
                <span className="text-xs text-gray-500 mr-1">Vista previa:</span>
                {['Sin extra', ...tier.presets.map((p) => `$${p}`), 'Otro monto'].map((label, i) => (
                  <span key={i} className="px-3 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700">
                    {label}
                  </span>
                ))}
                <span className="text-xs text-gray-500 ml-1">(maximo ${tier.max} MXN)</span>
              </div>
            )}
          </div>
        );
      })}

      {!allValid && (
        <p className="text-sm text-red-600">Corrige los montos marcados en rojo para poder guardar.</p>
      )}
    </div>
  );
};
