export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;

export const DOCUMENT_TYPES = {
  'application/pdf': 'PDF',
  'application/msword': 'Word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.ms-excel': 'Excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'image/png': 'Image',
  'image/jpeg': 'Image',
};

export const DOCUMENT_ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg';

export function formatFileSize(bytes) {
  const size = Number(bytes) || 0;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateDocument(file) {
  if (!file) return '';
  if (!DOCUMENT_TYPES[file.type]) {
    return 'Attach a PDF, Word, Excel, PNG, or JPG file.';
  }
  if (file.size > DOCUMENT_MAX_BYTES) {
    return `That file is ${formatFileSize(file.size)}. The limit is ${formatFileSize(DOCUMENT_MAX_BYTES)}.`;
  }
  if (file.size === 0) return 'That file is empty.';
  return '';
}

export function safeDocumentName(name) {
  const cleaned = String(name || 'document')
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(-80);
  return cleaned || 'document';
}
