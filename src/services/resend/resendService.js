import { supabaseClientManager } from '../supabase/supabaseClient';
import { validateEmailFormat } from '../../utils/emailValidator';

async function invoke(functionName, body) {
  const client = supabaseClientManager.getClient();
  if (!client) throw new Error('Supabase is required for secure email delivery.');
  const { data, error } = await client.functions.invoke(functionName, { body });
  if (error) throw new Error(error.message || 'Secure email operation failed.');
  if (data?.error) throw new Error(data.error);
  return data;
}

export const resendService = {
  getConfig: () => ({
    managedBy: 'Supabase Edge Function secrets',
    fromEmail: 'Configured on the server',
  }),

  saveConfig: () => {
    throw new Error('Resend secrets must be configured with Supabase Edge Function secrets.');
  },

  broadcastNewsletter: async (newsletter) => {
    if (!newsletter?.id) throw new Error('A saved newsletter is required before broadcast.');
    return invoke('newsletter-broadcast', { newsletterId: newsletter.id });
  },

  sendTestEmail: async (targetEmail) => {
    const validation = validateEmailFormat(targetEmail);
    if (!validation.isValid) return { success: false, message: validation.error };
    try {
      const result = await invoke('newsletter-test', { email: validation.cleanEmail });
      return {
        success: true,
        message: `Secure test email dispatched to ${validation.cleanEmail}.`,
        ...result,
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  },
};
