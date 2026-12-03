export const LETTER_MAX_BYTES = 5 * 1024 * 1024;

export const LETTER_TYPES = {
  'application/pdf': 'PDF',
  'application/msword': 'Word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
};

export const LETTER_ACCEPT = '.pdf,.doc,.docx';

export function validateLetterFile(file) {
  if (!file) return '';
  if (!LETTER_TYPES[file.type]) return 'Upload a PDF or Word file.';
  if (file.size === 0) return 'That file is empty.';
  if (file.size > LETTER_MAX_BYTES) return 'Letter files can be up to 5 MB.';
  return '';
}
