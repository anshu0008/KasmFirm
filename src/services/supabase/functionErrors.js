// supabase-js hides the body of a failed Edge Function call behind error.context (a Response).
// This pulls out the server's own message when there is one, and otherwise uses the fallback.
export async function readFunctionError(error, fallback) {
  try {
    const body = await error?.context?.json?.();
    if (body?.error) return body.error;
  } catch {
    // The body was empty or not JSON.
  }
  return fallback;
}
