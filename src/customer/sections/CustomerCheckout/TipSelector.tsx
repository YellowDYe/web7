import React, { useEffect, useRef, useState } from 'react';
import { HandHeart, Info, TriangleAlert as AlertTriangle } from 'lucide-react';

interface TipSelectorProps {
  value: number;
  onChange: (amount: number) => void;
  onValidityChange: (isValid: boolean) => void;
  presets: number[];
  max: number;
  disabled?: boolean;
  compact?: boolean;
}

const formatMoney = (amount: number) =>
  amount.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const TipSelector: React.FC<TipSelectorProps> = ({ value, onChange, onValidityChange, presets, max, disabled, compact }) => {
  const [mode, setMode] = useState<'none' | 'preset' | 'custom'>(value > 0 ? (presets.includes(value) ? 'preset' : 'custom') : 'none');
  const [customText, setCustomText] = useState(mode === 'custom' ? String(value) : '');
  const [customError, setCustomError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showInfo) return;
    const close = (e: MouseEvent | TouchEvent) => {
      if (infoRef.current && !infoRef.current.contains(e.target as Node)) setShowInfo(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
    };
  }, [showInfo]);

  const selectNone = () => {
    setMode('none');
    setCustomError(null);
    onValidityChange(true);
    onChange(0);
  };

  const selectPreset = (amount: number) => {
    setMode('preset');
    setCustomError(null);
    onValidityChange(true);
    onChange(amount);
  };

  const selectCustom = () => {
    setMode('custom');
    applyCustom(customText);
  };

  const applyCustom = (text: string) => {
    setCustomText(text);
    const trimmed = text.trim();
    if (trimmed === '') {
      setCustomError(null);
      onValidityChange(true);
      onChange(0);
      return;
    }
    if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) {
      setCustomError('Ingresa solo numeros, con maximo 2 decimales.');
      onValidityChange(false);
      onChange(0);
      return;
    }
    const amount = Number(trimmed);
    if (amount > max) {
      setCustomError(`El monto maximo es ${max} MXN.`);
      onValidityChange(false);
      onChange(0);
      return;
    }
    setCustomError(null);
    onValidityChange(true);
    onChange(Math.round(amount * 100) / 100);
  };

  const chipClass = (active: boolean) =>
    `min-h-[44px] ${compact ? 'px-3' : 'px-4'} py-2 rounded-xl border-2 text-sm font-semibold transition-all duration-200 disabled:opacity-50 ${
      active
        ? 'border-green-600 bg-green-600 text-white shadow-sm'
        : 'border-gray-200 bg-white text-gray-700 hover:border-green-400 hover:bg-green-50'
    }`;

  return (
    <div className={compact ? 'mb-4 pb-4 border-b border-gray-200' : 'bg-white rounded-xl p-5 border-2 border-gray-200 shadow-sm'}>
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className={`${compact ? 'text-base' : 'text-lg'} font-bold text-gray-900 flex items-center`}>
          <HandHeart className="w-5 h-5 mr-2 text-green-600" /> ¿Gustas dar un extra?
        </h3>
        <div className="relative" ref={infoRef}>
          <button
            type="button"
            aria-label="Mas informacion sobre el extra"
            aria-expanded={showInfo}
            onClick={() => setShowInfo((s) => !s)}
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
            className="p-1.5 rounded-full text-gray-400 hover:text-green-700 hover:bg-green-50 transition-colors"
          >
            <Info className="w-5 h-5" />
          </button>
          {showInfo && (
            <div
              role="tooltip"
              className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-3rem)] z-20 rounded-lg bg-gray-900 px-4 py-3 text-xs leading-relaxed text-white shadow-lg"
            >
              El 100% de este monto se entrega a los trabajadores de nuestra cocina, quienes preparan tus comidas cada semana.
            </div>
          )}
        </div>
      </div>
      <p className={`text-sm text-gray-600 ${compact ? 'mb-3' : 'mb-4'}`}>El 100% ira dirigido a los trabajadores de la cocina.</p>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={disabled} onClick={selectNone} className={chipClass(mode === 'none')}>
          Sin extra
        </button>
        {presets.map((amount) => (
          <button
            key={amount}
            type="button"
            disabled={disabled}
            onClick={() => selectPreset(amount)}
            className={chipClass(mode === 'preset' && value === amount)}
          >
            ${Number.isInteger(amount) ? amount : formatMoney(amount)}
          </button>
        ))}
        <button type="button" disabled={disabled} onClick={selectCustom} className={chipClass(mode === 'custom')}>
          Otro monto
        </button>
      </div>

      {mode === 'custom' && (
        <div className="mt-4">
          <label htmlFor="tip-custom" className="block text-sm font-medium text-gray-700 mb-1">
            Monto del extra (maximo ${max} MXN)
          </label>
          <div className={`relative ${compact ? '' : 'max-w-xs'}`}>
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
            <input
              id="tip-custom"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={customText}
              disabled={disabled}
              onChange={(e) => applyCustom(e.target.value.replace(',', '.'))}
              className={`w-full pl-7 pr-14 py-2.5 rounded-lg border-2 text-base focus:outline-none transition-colors ${
                customError ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-green-500'
              }`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">MXN</span>
          </div>
          {customError && <p className="mt-2 text-sm text-red-600">{customError}</p>}
        </div>
      )}

      {mode === 'custom' && !customError && value > 0 && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-900 leading-relaxed">
            Vas a agregar <span className="text-lg font-bold">${formatMoney(value)} MXN</span> como extra para la cocina. Revisa que el monto sea correcto antes de pagar.
          </p>
        </div>
      )}

      {mode === 'preset' && value > 0 && (
        <p className="mt-4 text-sm text-green-700">
          Gracias. Se agregaran <span className="font-bold">${formatMoney(value)} MXN</span> a tu total.
        </p>
      )}
    </div>
  );
};
