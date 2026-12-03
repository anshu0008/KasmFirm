export function resolveAuthor(raw) {
  if (!raw) return { name: 'KASM & Co.', role: '', initials: 'K', avatar: '' };
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') return resolveAuthor(parsed);
      } catch {
        /* plain name */
      }
    }
    return { name: trimmed, role: '', initials: trimmed.slice(0, 1).toUpperCase(), avatar: '' };
  }
  const name =
    typeof raw.name === 'string'
      ? raw.name
      : raw.name != null
        ? String(raw.name)
        : 'KASM & Co.';
  if (name.trim().startsWith('{') && name.includes('"')) {
    try {
      const nested = JSON.parse(name);
      if (nested && typeof nested === 'object') return resolveAuthor(nested);
    } catch {
      /* keep name */
    }
  }
  return {
    name,
    role: typeof raw.role === 'string' ? raw.role : '',
    initials:
      typeof raw.initials === 'string' && raw.initials
        ? raw.initials
        : name.slice(0, 1).toUpperCase(),
    avatar: typeof raw.avatar === 'string' ? raw.avatar : '',
  };
}
