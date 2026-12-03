export function friendlyPortalError(error) {
  const message = typeof error === 'string' ? error : error?.message || '';
  const text = message.toLowerCase();

  if (!message) return 'Something went wrong. Please try again.';
  if (text.includes('invalid login credentials')) {
    return 'That email and password are not a portal login. Employees sign in with Google using the email on the staff list. The staff list does not store a password.';
  }
  if (text.includes('email not confirmed')) {
    return 'This email has not been confirmed yet. Sign in with Google, or ask System Support to confirm the account.';
  }
  if (text.includes('signups not allowed') || text.includes('user not allowed') || text.includes('signup is disabled')) {
    return 'New logins cannot be created from this page. Ask a Managing Partner or System Support to add your work email, then use Google.';
  }
  if (text.includes('does not have an active') || text.includes('not on the active staff')) {
    return 'This account is not on the active staff list. Ask a Managing Partner or System Support to add this email, then sign in with Google.';
  }
  if (text.includes('duplicate') || text.includes('already exists') || text.includes('unique')) {
    return 'That email is already on the staff list.';
  }
  if (text.includes('row-level security') || text.includes('permission denied') || text.includes('42501')) {
    return 'Your role cannot make this change. Sign out, sign in again, and retry. If it still fails, the latest database update may not be applied.';
  }
  if (text.includes('failed to send') || text.includes('cors') || text.includes('edge function') || text.includes('network')) {
    return 'The portal could not reach the server. Check your connection and try again.';
  }
  if (text.includes('supabase is required') || text.includes('supabase must be configured')) {
    return 'The portal is not connected to Supabase yet. Add the project URL and public key, then reload.';
  }
  return 'Something went wrong. Please try again. If it continues, tell System Support what you were doing.';
}
