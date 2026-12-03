import React from 'react';
import { KasmInput } from '../common/package';

// The letter's writing surface. It is a plain multiline field for now. When a richer editor is
// chosen, replace the body of this component only; the page around it passes `value` and
// `onChange(text)` and does not care how the text is produced.
export function NewsletterBodyEditor({
  value,
  onChange,
  disabled = false,
  rows = 14,
  error = '',
}) {
  return (
    <KasmInput
      id="nl-content"
      name="content"
      label="Letter body"
      multiline
      rows={rows}
      fullWidth
      value={value}
      disabled={disabled}
      error={Boolean(error)}
      helperText={error || undefined}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Draft your firm's commentary, statutory links, and analysis..."
    />
  );
}
