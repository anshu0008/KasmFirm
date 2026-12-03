import React from 'react';

const modules = import.meta.glob('../assets/icons/*.svg', {
  import: 'ReactComponent',
  eager: true,
});

const icons = Object.fromEntries(
  Object.entries(modules).map(([file, component]) => [
    file.split('/').pop().replace(/\.svg$/, ''),
    component,
  ]),
);

export function KasmIcon({ name, size = 20, title }) {
  const Icon = icons[name];
  if (!Icon) return null;
  return (
    <Icon
      width={size}
      height={size}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      style={{ display: 'block', flexShrink: 0 }}
    />
  );
}

export default KasmIcon;
