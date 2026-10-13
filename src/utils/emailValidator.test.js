import { describe, expect, it } from 'vitest';
import { validateEmailFormat } from './emailValidator';

describe('validateEmailFormat', () => {
  it('normalizes a valid business email', () => {
    expect(validateEmailFormat(' Finance@Example.COM ')).toEqual({
      isValid: true,
      error: null,
      cleanEmail: 'finance@example.com',
    });
  });

  it.each([
    '',
    'not-an-email',
    'a@@example.com',
    'a@example',
    'a..b@example.com',
    'person@mailinator.com',
  ])('rejects invalid or disposable address %s', (email) => {
    expect(validateEmailFormat(email).isValid).toBe(false);
  });
});
