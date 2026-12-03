const baseCorsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const DEFAULT_PRODUCTION_ORIGIN = 'https://kasm.co.in';

export function corsHeadersFor(request?: Request) {
  const origin = request?.headers.get('Origin') || '';
  const configured = (Deno.env.get('ALLOWED_ORIGIN') || DEFAULT_PRODUCTION_ORIGIN)
    .split(',')
    .map((value) => value.trim())
    .filter((value) => Boolean(value) && value !== '*');
  const allowLocalhost = Deno.env.get('ALLOW_LOCALHOST_CORS') === 'true';
  const localOrigin = allowLocalhost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const permitted = Boolean(origin) && (configured.includes(origin) || localOrigin);
  return {
    ...baseCorsHeaders,
    'Access-Control-Allow-Origin': permitted ? origin : (configured[0] || DEFAULT_PRODUCTION_ORIGIN),
    Vary: 'Origin',
  };
}

export const corsHeaders = corsHeadersFor();

export function json(body: unknown, status = 200, headers: Record<string, string> = corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function newsletterHtml(newsletter: Record<string, unknown>, email: string, token: string) {
  const siteUrl = Deno.env.get('PUBLIC_SITE_URL') || 'https://kasm.co.in';
  const body = escapeHtml(newsletter.content_text).replaceAll('\n', '<br>');

  return `<!doctype html>
<html><body style="margin:0;background:#fbf8ff;color:#131b2e;font-family:Arial,sans-serif">
<main style="max-width:600px;margin:20px auto;background:#fff;border:1px solid #e3e1eb">
<header style="background:#00288e;color:#fff;padding:28px;text-align:center">
<strong>KASM &amp; Co. Chartered Accountants</strong>
</header>
<article style="padding:28px;line-height:1.6">
<h1 style="font-size:22px">${escapeHtml(newsletter.subject)}</h1>
${newsletter.preview_text ? `<p><em>${escapeHtml(newsletter.preview_text)}</em></p>` : ''}
<div>${body}</div>
</article>
<footer style="padding:20px;background:#f4f2fc;text-align:center;font-size:12px">
<p>Sent to ${escapeHtml(email)} · ICAI FRN 148920W</p>
<a href="${siteUrl}/unsubscribe?token=${encodeURIComponent(token)}">Unsubscribe</a>
</footer></main></body></html>`;
}
