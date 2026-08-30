import { validateEmailFormat } from '../../utils/emailValidator';

const STORAGE_KEY_RESEND = 'kasm_resend_config';

export const resendService = {
  getConfig: () => {
    const env = import.meta.env || {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RESEND);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}

    return {
      apiKey: env.VITE_RESEND_API_KEY || '',
      fromEmail: env.VITE_RESEND_FROM_EMAIL || 'KASM & Co. Briefings <newsletter@kasmco.in>',
    };
  },

  saveConfig: (config) => {
    localStorage.setItem(STORAGE_KEY_RESEND, JSON.stringify(config));
  },

  /**
   * Generates clean HTML template for firm newsletters
   */
  generateNewsletterHtml: (newsletter, recipientEmail) => {
    const firmName = 'KASM & Co. Chartered Accountants';
    const currentYear = new Date().getFullYear();

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${newsletter.subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #fbf8ff; margin: 0; padding: 0; color: #131b2e; }
    .container { max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e3e1eb; }
    .header { background-color: #00288e; padding: 28px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0 0; font-size: 12px; color: #dae2fd; text-transform: uppercase; letter-spacing: 1px; }
    .content { padding: 32px 28px; line-height: 1.6; }
    .headline { font-size: 22px; font-weight: 800; color: #131b2e; margin-top: 0; margin-bottom: 12px; }
    .preview { color: #565e74; font-size: 14px; margin-bottom: 20px; font-style: italic; border-left: 3px solid #00288e; padding-left: 12px; }
    .body-text { font-size: 15px; color: #444653; }
    .footer { background-color: #f4f2fc; padding: 24px; text-align: center; font-size: 12px; color: #757785; border-top: 1px solid #e3e1eb; }
    .footer a { color: #00288e; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${firmName}</h1>
      <p>Executive Financial & Regulatory Intelligence</p>
    </div>
    <div class="content">
      <h2 class="headline">${newsletter.subject}</h2>
      ${newsletter.previewText ? `<div class="preview">${newsletter.previewText}</div>` : ''}
      <div class="body-text">
        ${newsletter.contentHtml || newsletter.contentText || ''}
      </div>
    </div>
    <div class="footer">
      <p>Sent to <strong>${recipientEmail || 'Subscriber'}</strong> by KASM & Co.</p>
      <p>402, Lotus Corporate Park, Andheri (East), Mumbai 400063 | ICAI FRN: 148920W</p>
      <p><a href="https://kasmco.in">Visit Portal</a> | <a href="https://kasmco.in/insights">All Insights</a></p>
    </div>
  </div>
</body>
</html>`;
  },

  /**
   * Broadcast newsletter to a list of subscribers via Resend
   */
  broadcastNewsletter: async (newsletter, subscribers) => {
    const config = resendService.getConfig();
    const apiKey = (config.apiKey || '').trim();
    const fromEmail = config.fromEmail || 'KASM Briefings <newsletter@kasmco.in>';

    const activeRecipients = subscribers.filter(s => s.status === 'Active');
    const totalCount = activeRecipients.length;

    if (totalCount === 0) {
      throw new Error('No active subscribers available for newsletter broadcast.');
    }

    console.log(`[ResendService] Broadcasting "${newsletter.subject}" to ${totalCount} active subscribers.`);

    // If Resend API key is configured
    if (apiKey && apiKey.startsWith('re_')) {
      try {
        const batchPayload = activeRecipients.map((sub) => ({
          from: fromEmail,
          to: [sub.email],
          subject: newsletter.subject,
          html: resendService.generateNewsletterHtml(newsletter, sub.email),
        }));

        // Resend Batch API
        const response = await fetch('https://api.resend.com/emails/batch', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(batchPayload),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || `Resend API returned HTTP ${response.status}`);
        }

        const data = await response.json();
        return {
          success: true,
          recipientCount: totalCount,
          message: `Broadcast successfully dispatched to ${totalCount} subscribers via Resend API.`,
          batchData: data,
        };
      } catch (err) {
        console.warn('[ResendService] Direct Resend API dispatch error:', err);
        throw new Error(`Resend broadcast failed: ${err.message}`);
      }
    } else {
      // Simulation / Preview Mode
      await new Promise(resolve => setTimeout(resolve, 800));
      return {
        success: true,
        recipientCount: totalCount,
        message: `[Preview Mode] Broadcast delivered to ${totalCount} active subscribers. Configure your Resend API Key in Settings for live SMTP delivery.`,
      };
    }
  },

  /**
   * Diagnostic Single Test Email
   */
  sendTestEmail: async (targetEmail, sampleNewsletter) => {
    const validation = validateEmailFormat(targetEmail);
    if (!validation.isValid) {
      return {
        success: false,
        message: validation.error,
      };
    }

    const config = resendService.getConfig();
    const apiKey = (config.apiKey || '').trim();
    const fromEmail = config.fromEmail || 'KASM Briefings <newsletter@kasmco.in>';

    const newsletter = sampleNewsletter || {
      subject: 'Diagnostic Test: KASM & Co. Weekly Financial Briefing',
      previewText: 'Automated verification test of Resend email delivery pipeline.',
      contentHtml: '<p>This is a live test broadcast validating your Resend API configuration, template rendering, and subscriber routing.</p>',
    };

    if (apiKey && apiKey.startsWith('re_')) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [validation.cleanEmail],
            subject: newsletter.subject,
            html: resendService.generateNewsletterHtml(newsletter, validation.cleanEmail),
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        return {
          success: true,
          message: `Test email dispatched to ${validation.cleanEmail} via Resend (ID: ${data.id || 'ok'}).`,
        };
      } catch (err) {
        return {
          success: false,
          message: `Resend test failed: ${err.message}`,
        };
      }
    } else {
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        success: true,
        message: `[Preview Mode] Test email verified for ${validation.cleanEmail}. Enter your Resend API Key in Settings for live inbox transmission.`,
      };
    }
  },
};
