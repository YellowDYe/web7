import React from 'react';
import { Clock, CalendarClock } from 'lucide-react';
import { getMexicoDate } from '../../utils/timezone';

export interface OrderCutoffValue {
  day: number;
  hour: number;
  minute: number;
}

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

const pad = (n: number) => String(n).padStart(2, '0');

function nextCutoff(value: OrderCutoffValue): Date {
  const now = getMexicoDate();
  const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), value.hour, value.minute, 0, 0);
  candidate.setDate(candidate.getDate() + ((value.day - now.getDay() + 7) % 7));
  if (candidate <= now) candidate.setDate(candidate.getDate() + 7);
  return candidate;
}

interface Props {
  value: Partial<OrderCutoffValue> | undefined;
  onChange: (key: keyof OrderCutoffValue, value: number) => void;
}

export const OrderCutoffSettings: React.FC<Props> = ({ value, onChange }) => {
  const cutoff: OrderCutoffValue = {
    day: value?.day ?? 6,
    hour: value?.hour ?? 11,
    minute: value?.minute ?? 0,
  };
  const timeLabel = `${pad(cutoff.hour)}:${pad(cutoff.minute)}`;
  const next = nextCutoff(cutoff);
  const nextLabel = next.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

  const handleTime = (raw: string) => {
    const [h, m] = raw.split(':').map(Number);
    if (Number.isInteger(h) && h >= 0 && h <= 23) onChange('hour', h);
    if (Number.isInteger(m) && m >= 0 && m <= 59) onChange('minute', m);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <CalendarClock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Corte semanal de pedidos del sitio web</h4>
            <p className="text-xs text-blue-700 mt-1">
              Define el día y la hora (hora de México) en que se cierra la semana de entrega. Los pedidos hechos
              después del corte se asignan a la semana siguiente. Este ajuste solo aplica al sitio web; los pedidos
              de WooCommerce usan su propio corte.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cutoff_day" className="block text-sm font-medium text-gray-700 mb-1">
            Día de corte
          </label>
          <select
            id="cutoff_day"
            value={cutoff.day}
            onChange={(e) => onChange('day', parseInt(e.target.value, 10))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
          >
            {DAY_ORDER.map((d) => (
              <option key={d} value={d}>{DAYS[d]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cutoff_time" className="block text-sm font-medium text-gray-700 mb-1">
            Hora de corte (hora de México)
          </label>
          <input
            id="cutoff_time"
            type="time"
            step={60}
            value={timeLabel}
            onChange={(e) => handleTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex items-start space-x-3">
        <Clock className="w-5 h-5 text-gray-500 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-gray-700 space-y-1">
          <p>
            Los pedidos hechos después del <span className="font-medium">{DAYS[cutoff.day].toLowerCase()} a las {timeLabel}</span> se
            entregan en la semana siguiente.
          </p>
          <p className="text-xs text-gray-500">
            Próximo corte: <span className="font-medium text-gray-700">{nextLabel} a las {timeLabel}</span>
          </p>
          <p className="text-xs text-gray-500">Recuerda presionar Guardar para aplicar el cambio.</p>
        </div>
      </div>
    </div>
  );
};
