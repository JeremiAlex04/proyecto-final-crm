import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertCircle, X } from 'lucide-react';

const SEGMENTOS = [
  'Cliente Estándar',
  'Frecuente Plata · Cruzero Plus',
  'Frecuente Plata · Cruzero Suite',
  'Frecuente Oro · Cruzero Suite',
  'Corporativo Cargo'
];

export default function ClienteModal({ open, clienteEdit = null, onClose, onSave }) {
  const isEdit = Boolean(clienteEdit);
  const [form, setForm] = useState({
    dni: '',
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccion: '',
    segmento: 'Cliente Estándar',
    consentimiento_lpdp: true
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (clienteEdit) {
      setForm({
        dni: clienteEdit.dni || '',
        nombres: clienteEdit.nombres || '',
        apellidos: clienteEdit.apellidos || '',
        email: clienteEdit.email || '',
        telefono: clienteEdit.telefono || '',
        direccion: clienteEdit.direccion || '',
        segmento: clienteEdit.segmento || 'Cliente Estándar',
        consentimiento_lpdp: Boolean(clienteEdit.consentimiento_lpdp)
      });
    } else {
      setForm({
        dni: '',
        nombres: '',
        apellidos: '',
        email: '',
        telefono: '',
        direccion: '',
        segmento: 'Cliente Estándar',
        consentimiento_lpdp: true
      });
    }
    setError('');
  }, [open, clienteEdit]);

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
    setSubmitting(true);
    const result = await onSave(form, isEdit);
    setSubmitting(false);

    if (result?.ok) {
      onClose();
    } else {
      setError(result?.error || 'No se pudo guardar el registro del cliente.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Editar cliente' : 'Nuevo cliente'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-cds-dark/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl border border-cds-border max-w-xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-cds-dark px-6 py-4 flex items-center justify-between border-b-2 border-cds-yellow">
          <h4 className="font-display font-bold text-base text-white">
            {isEdit ? `Editar Perfil · DNI ${form.dni}` : 'Registrar Nuevo Cliente (Padrón 360°)'}
          </h4>
          <button onClick={onClose} aria-label="Cerrar" className="text-slate-300 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start space-x-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="crm-label block mb-1.5">DNI / RUC *</label>
              <input
                type="text"
                required
                disabled={isEdit}
                value={form.dni}
                onChange={(e) => setForm({ ...form, dni: e.target.value })}
                placeholder="Ej. 48291034"
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:border-cds-blue focus:outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="crm-label block mb-1.5">Segmento Comercial</label>
              <select
                value={form.segmento}
                onChange={(e) => setForm({ ...form, segmento: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border bg-white focus:border-cds-blue focus:outline-none"
              >
                {SEGMENTOS.map(seg => (
                  <option key={seg} value={seg}>{seg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="crm-label block mb-1.5">Nombres *</label>
              <input
                type="text"
                required
                value={form.nombres}
                onChange={(e) => setForm({ ...form, nombres: e.target.value })}
                placeholder="Ej. Andrea Lucía"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:border-cds-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="crm-label block mb-1.5">Apellidos *</label>
              <input
                type="text"
                required
                value={form.apellidos}
                onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                placeholder="Ej. Morales Quispe"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:border-cds-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="crm-label block mb-1.5">Correo electrónico</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="cliente@correo.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:border-cds-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="crm-label block mb-1.5">Teléfono / WhatsApp</label>
              <input
                type="text"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                placeholder="987654321"
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border focus:border-cds-blue focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="crm-label block mb-1.5">Dirección</label>
            <input
              type="text"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              placeholder="Av. Javier Prado Este 1109, Lima"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border focus:border-cds-blue focus:outline-none"
            />
          </div>

          <label className="flex items-start space-x-3 p-3.5 rounded-lg bg-cds-surface border border-cds-border cursor-pointer">
            <input
              type="checkbox"
              checked={form.consentimiento_lpdp}
              onChange={(e) => setForm({ ...form, consentimiento_lpdp: e.target.checked })}
              className="mt-1 h-4 w-4 accent-cds-blue rounded"
            />
            <div className="text-xs text-slate-700 leading-relaxed">
              <div className="font-semibold text-cds-dark flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Consentimiento de Protección de Datos Personales (Ley N° 29733)</span>
              </div>
              <span className="text-slate-500">Autoriza el tratamiento de datos para atención omnicanal y notificaciones de viaje o carga.</span>
            </div>
          </label>

          <div className="flex justify-end space-x-3 pt-2">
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
              {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
