import { describe, expect, it } from 'vitest';
import { friendlyPortalError } from './portalErrors';

describe('friendlyPortalError', () => {
  it('explains a password that was never stored', () => {
    expect(friendlyPortalError({ message: 'Invalid login credentials' }))
      .toMatch(/does not store a password/i);
  });

  it('explains a missing staff profile without showing a database code', () => {
    expect(friendlyPortalError(new Error('new row violates row-level security policy')))
      .toMatch(/cannot make this change/i);
  });
});
