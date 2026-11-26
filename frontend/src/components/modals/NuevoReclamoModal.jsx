import React, { useState, useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';

const PCI_REGEX = /\b(?:\d[ -]*?){13,16}\b/;

export default function NuevoReclamoModal({ open, defaultDni = '44892103', onClose, onSubmit }) {
  const [form, setForm] = useState({
    documento: defaultDni,
    tipo: 'Reclamo Formal',
    servicio: 'Pasajes - Cruzero Suite',
    detalle: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(prev => ({ ...prev, documento: defaultDni || '44892103' }));
      setError('');
    }
  }, [open, defaultDni]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (PCI_REGEX.test(form.detalle)) {
      setError('No se permite ingresar números de tarjetas bancarias por seguridad (PCI-DSS).');
      return;
    }

    setSubmitting(true);
    const result = await onSubmit(form);
    setSubmitting(false);

    if (result?.ok) {
      setForm(prev => ({ ...prev, detalle: '' }));
      onClose();
    } else {
      setError(result?.error || 'No se pudo registrar el reclamo.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nuevo reclamo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-cds-dark/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl border border-cds-border max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-cds-dark px-6 py-4 flex items-center justify-between border-b-2 border-cds-yellow">
          <h4 className="font-display font-bold text-base text-white">Nuevo Reclamo</h4>
          <button onClick={onClose} aria-label="Cerrar" className="text-slate-300 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start space-x-2.5">
              <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="crm-label block mb-1.5">DNI</label>
              <input
                type="text"
                required
                value={form.documento}
                onChange={(e) => setForm({ ...form, documento: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="crm-label block mb-1.5">Servicio</label>
              <select
                value={form.servicio}
                onChange={(e) => setForm({ ...form, servicio: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none"
              >
                <option>Pasajes - Cruzero Suite</option>
                <option>Pasajes - Cruzero Plus</option>
                <option>Cargo Encomiendas</option>
                <option>Equipaje y Bodega</option>
              </select>
            </div>
          </div>

          <div>
            <label className="crm-label block mb-1.5">Descripción</label>
            <textarea
              rows="4"
              required
              value={form.detalle}
              onChange={(e) => setForm({ ...form, detalle: e.target.value })}
              placeholder="Describa el motivo del reclamo..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-cds-blue hover:bg-cds-royal text-white disabled:opacity-60 transition"
            >
              {submitting ? 'Guardando...' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
