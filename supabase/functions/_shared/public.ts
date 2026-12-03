// Helpers for the two public forms (consultation and newsletter signup).
// They are called by strangers, so every call is rate limited and, when a reCAPTCHA secret is
// set, scored before anything is written.

// deno-lint-ignore no-explicit-any
type Admin = any;

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('cf-connecting-ip')
    || request.headers.get('x-real-ip')
    || (request.headers.get('x-forwarded-for') || '').split(',')[0]
    || '';
  return forwarded.trim() || 'unknown';
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

// True while the caller is under the limit. The IP is hashed before it is stored.
// If the counter cannot be read the call is allowed: a broken counter should not block real
// enquiries, and the CAPTCHA still applies.
export async function underRateLimit(
  admin: Admin,
  request: Request,
  form: string,
  maxHits: number,
  windowSeconds: number,
): Promise<boolean> {
  const bucket = `${form}:${(await sha256Hex(clientIp(request))).slice(0, 32)}`;
  const { data, error } = await admin.rpc('rate_limit_hit', {
    bucket,
    max_hits: maxHits,
    window_seconds: windowSeconds,
  });
  if (error) {
    console.error('Rate limit check failed', error.message);
    return true;
  }
  return data !== false;
}

// reCAPTCHA v3. With no RECAPTCHA_SECRET the check is skipped, so set the secret before launch.
export async function passesCaptcha(token: unknown, action: string, request: Request): Promise<boolean> {
  const secret = Deno.env.get('RECAPTCHA_SECRET');
  if (!secret) return true;
  if (typeof token !== 'string' || token.length < 20) return false;

  const body = new URLSearchParams({ secret, response: token });
  const ip = clientIp(request);
  if (ip !== 'unknown') body.set('remoteip', ip);

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', { method: 'POST', body });
    const result = await response.json();
    const minimum = Number(Deno.env.get('RECAPTCHA_MIN_SCORE') || '0.5');
    return Boolean(result.success) && result.action === action && Number(result.score) >= minimum;
  } catch (error) {
    console.error('reCAPTCHA verification failed', error);
    return false;
  }
}

export function validEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// Sends one mail through Resend. Never throws; the caller decides what a failure means.
export async function sendMail(
  resendKey: string,
  mail: { from: string; to: string; subject: string; html: string; replyTo?: string },
): Promise<{ ok: boolean; reason: string }> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: mail.from,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
    });
    if (response.ok) return { ok: true, reason: '' };
    const provider = await response.json().catch(() => ({}));
    return { ok: false, reason: provider.message || `Resend returned ${response.status}` };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'Mail request failed' };
  }
}
