import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

const STYLES = {
  error: {
    box: 'bg-red-950 border-red-500 text-red-50',
    Icon: AlertOctagon,
    iconColor: 'text-red-400'
  },
  warning: {
    box: 'bg-amber-950 border-amber-400 text-amber-50',
    Icon: AlertTriangle,
    iconColor: 'text-amber-400'
  },
  info: {
    box: 'bg-cds-dark border-cds-yellow text-white',
    Icon: Info,
    iconColor: 'text-cds-yellow'
  },
  success: {
    box: 'bg-emerald-950 border-emerald-400 text-emerald-50',
    Icon: CheckCircle,
    iconColor: 'text-emerald-400'
  }
};

export default function ToastContainer({ toast, onDismiss }) {
  if (!toast) return null;
  const { box, Icon, iconColor } = STYLES[toast.type] || STYLES.info;

  return (
    <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-50 max-w-md w-full px-4 sm:px-0">
      <div className={`p-3.5 rounded-xl shadow-crm-elevated border flex items-start space-x-3 ${box}`}>
        <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${iconColor}`} />
        <div className="flex-1 min-w-0">
          <h4 className="font-display font-semibold text-xs leading-snug">{toast.title}</h4>
          <p className="text-[11px] mt-0.5 opacity-90 leading-relaxed">{toast.message}</p>
        </div>
        <button
          onClick={onDismiss}
          aria-label="Cerrar notificación"
          className="text-white/60 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
