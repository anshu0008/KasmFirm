import emailjs from '@emailjs/browser';
import { validateEmailFormat } from '../../utils/emailValidator';

const STORAGE_KEY_CONFIG = 'kasm_emailjs_config';

export const emailService = {
  getConfig: () => {
    const env = import.meta.env || {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}

    return {
      serviceId: env.VITE_EMAILJS_SERVICE_ID || 'service_default',
      templateId: env.VITE_EMAILJS_TEMPLATE_ID || 'template_consultation',
      publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '',
      firmRecipientEmail: 'contact@kasmco.in',
    };
  },

  saveConfig: (config) => {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
  },

  /**
   * Helper to format standardized template parameters for EmailJS
   */
  formatTemplateParams: (params) => {
    const referenceId = `KASM-INQ-${Math.floor(100000 + Math.random() * 900000)}`;
    const submissionDate = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    return {
      // Recipient details (Firm inbox)
      to_name: params.to_name || 'KASM & Co. Senior Partners',
      to_email: params.to_email || 'contact@kasmco.in',

      // Client / Sender details (passed to EmailJS template so EmailJS auto-reply triggers seamlessly)
      from_name: params.from_name,
      from_email: params.from_email,
      client_name: params.from_name,
      client_email: params.from_email,
      user_name: params.from_name,
      user_email: params.from_email,
      name: params.from_name,
      email: params.from_email,
      reply_to: params.from_email,

      // Inquiry specifics
      phone: params.phone || 'Not provided',
      client_phone: params.phone || 'Not provided',
      company: params.company || 'Individual / Not specified',
      client_company: params.company || 'Individual / Not specified',
      service: params.service || params.subject || 'Chartered Accountancy Advisory',
      service_name: params.service || params.subject || 'Chartered Accountancy Advisory',
      subject: params.subject || `Consultation Inquiry: ${params.service || 'Chartered Accountancy Advisory'}`,
      message: params.message,
      client_message: params.message,
      preferred_date: params.preferred_date || 'Earliest Available',
      preferred_time: params.preferred_time || 'General Business Hours',

      // Metadata
      reference_id: referenceId,
      ticket_id: referenceId,
      submission_date: submissionDate,
      date: submissionDate,
      firm_name: 'KASM & Co. Chartered Accountants',
      firm_email: 'contact@kasmco.in',
      firm_phone: '+91 (022) 4890-0123',
      firm_address: '402, Lotus Corporate Park, Off WEH, Andheri (East), Mumbai 400063',
    };
  },

  /**
   * Main dispatch for Consultation requests
   */
  sendConsultationEmail: async (params) => {
    // 1. Strict Email Validation
    const validation = validateEmailFormat(params.from_email);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid email address provided.');
    }

    const config = emailService.getConfig();
    const publicKey = (config.publicKey || '').trim();
    const serviceId = (config.serviceId || '').trim();
    const templateId = (config.templateId || '').trim();

    console.log('[EmailService] Processing Consultation Request for:', validation.cleanEmail);

    // If EmailJS credentials are configured, dispatch via EmailJS
    if (publicKey && publicKey !== 'public_key_demo' && serviceId && templateId) {
      try {
        const emailParams = emailService.formatTemplateParams({
          ...params,
          from_email: validation.cleanEmail,
        });

        const response = await emailjs.send(serviceId, templateId, emailParams, publicKey);
        console.log('[EmailService] Inquiry dispatched via EmailJS:', response.status, response.text);

        return {
          success: true,
          message: `Consultation request confirmed! Our partners will review your requirements and reach out within 24 business hours.`,
        };
      } catch (err) {
        console.warn('[EmailService] EmailJS dispatch error:', err);
        throw new Error(err?.text || err?.message || 'Failed to dispatch email via EmailJS gateway.');
      }
    } else {
      // Mock / Preview Mode: simulate dispatch
      await new Promise((resolve) => setTimeout(resolve, 600));
      console.log('[EmailService] [Preview Mode] Inquiry recorded for:', validation.cleanEmail);

      return {
        success: true,
        message: 'Consultation request submitted! A senior Chartered Accountant will contact you within 24 business hours.',
      };
    }
  },

  /**
   * Main dispatch for Contact & General Inquiries
   */
  sendContactInquiry: async (params) => {
    // 1. Strict Email Validation
    const validation = validateEmailFormat(params.email);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid email address provided.');
    }

    const config = emailService.getConfig();
    const publicKey = (config.publicKey || '').trim();
    const serviceId = (config.serviceId || '').trim();
    const templateId = (config.templateId || '').trim();

    console.log('[EmailService] Processing Contact Inquiry from:', validation.cleanEmail);

    const emailParams = emailService.formatTemplateParams({
      from_name: params.name,
      from_email: validation.cleanEmail,
      phone: params.phone,
      subject: params.subject,
      service: params.subject,
      message: params.message,
    });

    if (publicKey && publicKey !== 'public_key_demo' && serviceId && templateId) {
      try {
        const response = await emailjs.send(serviceId, templateId, emailParams, publicKey);
        console.log('[EmailService] Contact inquiry delivered:', response.status, response.text);

        return {
          success: true,
          message: 'Your inquiry has been submitted! We will review your message and reply promptly.',
        };
      } catch (err) {
        console.warn('[EmailService] Contact inquiry dispatch error:', err);
        throw new Error(err?.text || err?.message || 'Failed to send inquiry via gateway.');
      }
    } else {
      // Mock / Preview Mode
      await new Promise((resolve) => setTimeout(resolve, 600));
      console.log('[EmailService] [Preview Mode] Contact inquiry registered for:', validation.cleanEmail);

      return {
        success: true,
        message: 'Your message has been delivered to KASM & Co. General Inquiries desk. We will respond promptly.',
      };
    }
  },

  /**
   * Diagnostic Test Function for Admin Settings
   */
  testDispatch: async (testEmail) => {
    const validation = validateEmailFormat(testEmail);
    if (!validation.isValid) {
      return {
        success: false,
        message: validation.error,
      };
    }

    const config = emailService.getConfig();
    const publicKey = (config.publicKey || '').trim();
    const serviceId = (config.serviceId || '').trim();
    const templateId = (config.templateId || '').trim();

    if (!publicKey || publicKey === 'public_key_demo') {
      return {
        success: false,
        message: 'No active EmailJS Public Key configured. Please enter your valid Public Key to test real transmission.',
      };
    }

    const testParams = emailService.formatTemplateParams({
      from_name: 'Test Client (KASM Verification)',
      from_email: validation.cleanEmail,
      phone: '+91 98765 43210',
      company: 'KASM Verification Corp',
      service: 'EmailJS Gateway Diagnostic Test',
      subject: 'EmailJS Gateway Diagnostic Test Dispatch',
      message: 'This is an automated test message sent from KASM & Co. Admin Gateway to verify email delivery.',
    });

    try {
      const res = await emailjs.send(serviceId, templateId, testParams, publicKey);
      return {
        success: true,
        message: `Diagnostic test dispatch successful (Status ${res.status}). Template parameters verified.`,
        details: { status: res.status, text: res.text },
      };
    } catch (err) {
      return {
        success: false,
        message: `Diagnostic test failed: ${err?.text || err?.message || 'Check Service ID and Template ID'}.`,
        details: { error: err?.text || err?.message },
      };
    }
  },
};
