// Google reCAPTCHA v3. It scores each visit in the background; there is no checkbox to solve.
// The site key is public by design. The secret key lives only in the Edge Function secrets.
// With no site key set, no token is sent and the server decides whether that is acceptable.

const SITE_KEY = import.meta.env?.VITE_RECAPTCHA_SITE_KEY || '';
let scriptPromise = null;

function loadScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.grecaptcha?.execute) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error('The spam check could not load.'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export async function getCaptchaToken(action) {
  if (!SITE_KEY) return '';
  try {
    await loadScript();
    return await new Promise((resolve, reject) => {
      window.grecaptcha.ready(() => {
        window.grecaptcha.execute(SITE_KEY, { action }).then(resolve, reject);
      });
    });
  } catch (error) {
    console.warn('[Captcha] Could not get a token:', error.message);
    return '';
  }
}
