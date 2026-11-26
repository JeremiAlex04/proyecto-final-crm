import React from 'react';

const BADGE_VARIANTS = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200/80',
  blue: 'bg-cds-sky text-cds-blue border-cds-blue/15',
  yellow: 'bg-cds-yellow-soft text-amber-900 border-cds-yellow/50',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-800 border-amber-200/80',
  danger: 'bg-red-50 text-red-700 border-red-200/80'
};

const DOT_COLORS = {
  neutral: 'bg-slate-400',
  blue: 'bg-cds-blue',
  yellow: 'bg-amber-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500'
};

export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold tracking-tight ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${className}`}
    >
      {dot && <span className={`w-2 h-2 rounded-full ${DOT_COLORS[variant] || DOT_COLORS.neutral}`} />}
      {children}
    </span>
  );
}

export function Skeleton({ className = 'h-5 w-full' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/75 ${className}`} />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="p-12 text-center space-y-4">
      {Icon && (
        <div className="w-14 h-14 rounded-xl bg-cds-sky border border-cds-blue/10 mx-auto flex items-center justify-center">
          <Icon className="w-7 h-7 text-cds-blue" />
        </div>
      )}
      <div className="space-y-1.5">
        <h4 className="font-display font-semibold text-cds-dark text-base">{title}</h4>
        {description && <p className="text-sm text-slate-500 max-w-md mx-auto">{description}</p>}
      </div>
      {action}
    </div>
  );
}
