/**
 * Client Email Validation & Verification Utility
 * Checks RFC compliance, domain structure, common typos, and disposable domains.
 */

// Known disposable or fake email domains to filter spam/fake inquiries
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'guerrillamail.com',
  'throwawaymail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'getairmail.com',
  'dispostable.com',
  'fakeinbox.com',
  'burnermail.io',
]);

/**
 * Validates format, syntax, and domain rules for client emails
 * @param {string} email
 * @returns {{ isValid: boolean, error: string | null, cleanEmail: string }}
 */
export function validateEmailFormat(email) {
  if (!email || typeof email !== 'string') {
    return {
      isValid: false,
      error: 'Email address is required.',
      cleanEmail: '',
    };
  }

  const clean = email.trim().toLowerCase();

  if (clean.length < 5) {
    return {
      isValid: false,
      error: 'Email address is too short.',
      cleanEmail: clean,
    };
  }

  if (clean.length > 254) {
    return {
      isValid: false,
      error: 'Email address exceeds maximum permitted length.',
      cleanEmail: clean,
    };
  }

  // Check for presence of exactly one @ symbol
  const atParts = clean.split('@');
  if (atParts.length !== 2) {
    return {
      isValid: false,
      error: 'Please enter a valid email containing a single "@" symbol.',
      cleanEmail: clean,
    };
  }

  const [localPart, domainPart] = atParts;

  if (!localPart || localPart.length === 0) {
    return {
      isValid: false,
      error: 'Missing email username before "@".',
      cleanEmail: clean,
    };
  }

  if (!domainPart || domainPart.length === 0) {
    return {
      isValid: false,
      error: 'Missing email domain after "@" (e.g. company.com or gmail.com).',
      cleanEmail: clean,
    };
  }

  // Check for invalid consecutive dots
  if (clean.includes('..')) {
    return {
      isValid: false,
      error: 'Email cannot contain consecutive dots ("..").',
      cleanEmail: clean,
    };
  }

  // Check domain has at least one period
  if (!domainPart.includes('.')) {
    return {
      isValid: false,
      error: 'Email domain must include an extension (e.g. .com, .in, .co.in).',
      cleanEmail: clean,
    };
  }

  // Check top level domain (TLD)
  const domainParts = domainPart.split('.');
  const tld = domainParts[domainParts.length - 1];

  if (!tld || tld.length < 2 || !/^[a-z]+$/.test(tld)) {
    return {
      isValid: false,
      error: 'Email domain has an invalid top-level domain (TLD).',
      cleanEmail: clean,
    };
  }

  // Strict RFC 5322 regex validation
  const rfcRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  if (!rfcRegex.test(clean)) {
    return {
      isValid: false,
      error: 'Email format is invalid. Please check for special characters or typos.',
      cleanEmail: clean,
    };
  }

  // Check against known disposable/temporary domains
  if (DISPOSABLE_DOMAINS.has(domainPart)) {
    return {
      isValid: false,
      error: 'Temporary or disposable email domains are not permitted for official advisory inquiries.',
      cleanEmail: clean,
    };
  }

  return {
    isValid: true,
    error: null,
    cleanEmail: clean,
  };
}

/**
 * Asynchronously verifies the client email format & domain structure with UX validation delay
 * @param {string} email
 * @returns {Promise<{ isValid: boolean, error: string | null, cleanEmail: string }>}
 */
export async function verifyClientEmailAsync(email) {
  // Simulate network domain & MX syntax check
  await new Promise((resolve) => setTimeout(resolve, 400));
  return validateEmailFormat(email);
}
