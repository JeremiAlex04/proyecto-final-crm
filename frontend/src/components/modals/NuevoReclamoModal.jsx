import React, { useState, useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';

// RN-07: detecta números de tarjeta (13 a 16 dígitos, admite espacios, guiones o puntos) que pasan el algoritmo de Luhn
function pasaLuhn(digitos) {
  let suma = 0;
  let doble = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let n = Number(digitos[i]);
    if (doble) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    suma += n;
    doble = !doble;
  }
  return suma % 10 === 0;
}

function contieneTarjeta(texto) {
  const corridas = String(texto || '').match(/\d+(?:[ .-]+\d+)*/g) || [];
  for (const corrida of corridas) {
    const grupos = corrida.split(/[ .-]+/);
    for (let i = 0; i < grupos.length; i++) {
      let digitos = '';
      for (let j = i; j < grupos.length; j++) {
        digitos += grupos[j];
        if (digitos.length > 16) break;
        if (digitos.length >= 13 && pasaLuhn(digitos)) return true;
      }
    }
  }
  return false;
}

export default function NuevoReclamoModal({ open, defaultDni = '44892103', defaultRef = '', defaultServicio = 'Pasajes - Cruzero Suite', onClose, onSubmit }) {
  const [form, setForm] = useState({
    documento: defaultDni,
    tipo: 'Reclamo Formal',
    canal: 'Ventanilla Terminal Javier Prado',
    servicio: defaultServicio,
    referencia: defaultRef,
    detalle: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(prev => ({
        ...prev,
        documento: defaultDni || '44892103',
        referencia: defaultRef || '',
        servicio: defaultServicio || 'Pasajes - Cruzero Suite'
      }));
      setError('');
    }
  }, [open, defaultDni, defaultRef, defaultServicio]);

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

    if (contieneTarjeta(form.detalle)) {
      setError('No se permite ingresar números de tarjetas bancarias por seguridad (PCI-DSS · RN-07).');
      return;
    }

    setSubmitting(true);
    const result = await onSubmit(form);
    setSubmitting(false);

    if (result?.ok) {
      setForm(prev => ({ ...prev, referencia: '', detalle: '' }));
      onClose();
    } else {
      setError(result?.error || 'No se pudo registrar el caso.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nuevo caso o reclamo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-cds-dark/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl border border-cds-border max-w-xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-cds-dark px-6 py-4 flex items-center justify-between border-b-2 border-cds-yellow">
          <h4 className="font-display font-bold text-base text-white">Nuevo Ticket / Reclamo Omnicanal</h4>
          <button onClick={onClose} aria-label="Cerrar" className="text-slate-300 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start space-x-2.5">
              <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="crm-label block mb-1.5">DNI / RUC del Cliente</label>
              <input
                type="text"
                required
                value={form.documento}
                onChange={(e) => setForm({ ...form, documento: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="crm-label block mb-1.5">Tipo de Atención</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none"
              >
                <option>Reclamo Formal</option>
                <option>Reclamo Formal INDECOPI</option>
                <option>Incidencia Operativa</option>
                <option>Solicitud / Consulta</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="crm-label block mb-1.5">Canal de Origen</label>
              <select
                value={form.canal}
                onChange={(e) => setForm({ ...form, canal: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none"
              >
                <option>Ventanilla Terminal Javier Prado</option>
                <option>Libro de Reclamaciones Web</option>
                <option>Call Center Fonobús</option>
                <option>BOT AVI WhatsApp</option>
              </select>
            </div>
            <div>
              <label className="crm-label block mb-1.5">Servicio Relacionado</label>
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
            <label className="crm-label block mb-1.5">N° Boleto o Guía (Opcional)</label>
            <input
              type="text"
              value={form.referencia}
              onChange={(e) => setForm({ ...form, referencia: e.target.value })}
              placeholder="Ej. BOL-2026-001 o GUIA-2026-8801"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none"
            />
          </div>

          <div>
            <label className="crm-label block mb-1.5">Descripción Original (Inmutable RN-05)</label>
            <textarea
              rows="4"
              required
              value={form.detalle}
              onChange={(e) => setForm({ ...form, detalle: e.target.value })}
              placeholder="Describa el motivo del caso o reclamo (sin datos de tarjetas financieras)..."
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
              {submitting ? 'Guardando...' : 'Registrar caso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
