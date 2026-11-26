import React, { useState, useEffect } from 'react';
import { Code2, Copy, Check, X } from 'lucide-react';

export default function XmlSoapModal({ open, xmlPayload, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(xmlPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mensaje SOAP 1.1"
      className="fixed inset-0 z-50 flex items-center justify-center bg-cds-dark/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-950 border border-slate-700 rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-cds-dark px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <Code2 className="w-5 h-5 text-cds-yellow" />
            <span className="font-display text-sm font-bold text-white">Mensaje SOAP 1.1</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center space-x-1.5 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button onClick={onClose} aria-label="Cerrar" className="p-1 text-slate-400 hover:text-white transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <pre className="p-6 text-sm font-mono text-cds-yellow bg-slate-950 overflow-x-auto leading-relaxed max-h-[65vh]">
          {xmlPayload}
        </pre>
      </div>
    </div>
  );
}
