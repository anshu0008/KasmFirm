import fs from 'node:fs';
import path from 'node:path';

const names = [
  'arrow-left', 'arrow-right', 'arrow-up-down', 'award', 'badge-check', 'bell',
  'book-open', 'building', 'building-2', 'calendar', 'calendar-plus', 'chart-column',
  'check', 'chevron-down', 'chevron-left', 'chevron-right', 'chevron-up',
  'circle-alert', 'circle-check', 'circle-help', 'circle-plus', 'circle-x', 'clock',
  'copy', 'database', 'download', 'eye', 'file', 'file-search', 'file-text', 'funnel',
  'gavel', 'gauge', 'graduation-cap', 'image', 'image-plus', 'inbox', 'info', 'key',
  'landmark', 'layout-dashboard', 'link', 'link-2-off', 'list-checks', 'lock', 'log-in',
  'mail', 'mail-check', 'map-pin', 'megaphone', 'menu', 'messages-square', 'moon',
  'move', 'newspaper', 'notebook-pen', 'phone', 'pipette', 'plus', 'quote', 'receipt',
  'refresh-cw', 'route', 'rss', 'save', 'search', 'search-x', 'send', 'settings',
  'share-2', 'shield', 'shield-check', 'star', 'store', 'sun', 'trash-2',
  'trending-up', 'triangle-alert', 'undo', 'upload', 'user-plus', 'users', 'x', 'zap',
];

const dest = path.join(process.cwd(), 'src', 'components', 'common', 'package', 'assets', 'icons');
fs.mkdirSync(dest, { recursive: true });

for (const name of names) {
  const url = `https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/${name}.svg`;
  const response = await fetch(url);
  if (!response.ok) {
    console.error('missing', name, response.status);
    continue;
  }
  const svg = await response.text();
  fs.writeFileSync(path.join(dest, `${name}.svg`), svg);
  console.log('saved', name);
}
