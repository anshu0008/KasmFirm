import React from 'react';

const variants = {
  default: 'bg-white border-[#e3e1eb] luxury-card-shadow',
  interactive: 'bg-white border-[#e3e1eb] luxury-card-shadow luxury-card-shadow-hover hover:border-[#00288e]/40',
  inverse: 'bg-slate-800/70 border-slate-700 text-white',
  stat: 'bg-[#f4f2fc] border-[#e3e1eb]',
};

export function SurfaceCard({
  as: Component = 'div',
  variant = 'default',
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={`rounded-2xl border ${variants[variant] || variants.default} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
