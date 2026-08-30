import React, { useState } from 'react';
import { CircularProgress } from '@mui/material';
import { api } from '../../services/api';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';

export const NewsletterSubscribeForm = ({
  variant = 'card',
  source = 'General Form',
  className = '',
}) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const check = validateEmailFormat(email);
    if (!check.isValid) {
      setFeedback({ type: 'error', message: check.error || 'Please enter a valid email address.' });
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      const verification = await verifyClientEmailAsync(email);
      if (!verification.isValid) {
        setFeedback({ type: 'error', message: verification.error || 'Invalid email address.' });
        setLoading(false);
        return;
      }

      const res = await api.subscribers.subscribe(verification.cleanEmail, source);
      setFeedback({ type: 'success', message: res.message || 'Successfully subscribed to the weekly financial brief.' });
      setEmail('');
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Subscription failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'hero') {
    return (
      <div className={`w-full max-w-md ${className}`}>
        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 bg-white/95 p-1.5 rounded-xl shadow-lg border border-slate-200 backdrop-blur-sm">
          <input
            id="hero-newsletter-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="Enter corporate email for weekly brief..."
            className="flex-1 px-4 py-2.5 text-sm text-[#1a1b22] bg-transparent outline-none placeholder:text-slate-400"
            required
          />
          <button
            id="hero-newsletter-submit-button"
            type="submit"
            disabled={loading}
            className="bg-[#00288e] hover:bg-[#1e40af] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm disabled:opacity-75"
          >
            {loading ? (
              <div className="flex items-center gap-1.5">
                <CircularProgress size={16} color="inherit" />
                <span className="text-xs">Verifying...</span>
              </div>
            ) : (
              <>
                <span>Subscribe</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </>
            )}
          </button>
        </form>
        {feedback && (
          <p className={`text-xs mt-2 font-medium ${feedback.type === 'success' ? 'text-emerald-700 bg-emerald-50 p-2 rounded' : 'text-rose-600 bg-rose-50 p-2 rounded'}`}>
            {feedback.message}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={className}>
        <form onSubmit={handleSubscribe} className="flex gap-2">
          <input
            id="inline-newsletter-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="Enter your email"
            className="flex-1 bg-white border border-[#c4c5d5] px-3.5 py-2 rounded-lg text-sm text-[#1a1b22] placeholder:text-slate-400 focus:outline-none focus:border-[#00288e]"
            required
          />
          <button
            id="inline-newsletter-submit-button"
            type="submit"
            disabled={loading}
            className="bg-[#00288e] hover:bg-[#1e40af] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center min-w-[70px]"
          >
            {loading ? <CircularProgress size={16} color="inherit" /> : 'Join'}
          </button>
        </form>
        {feedback && (
          <p className={`text-xs mt-2 ${feedback.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {feedback.message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-br from-[#f4f2fc] to-[#e8eafc] p-6 sm:p-8 rounded-2xl border border-[#c4c5d5]/50 ${className}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center">
          <span className="material-symbols-outlined">mark_email_read</span>
        </div>
        <div>
          <h4 className="font-bold text-lg text-[#131b2e]">The Weekly Ledger Brief</h4>
          <p className="text-xs text-[#565e74]">Curated by Senior Chartered Accountants</p>
        </div>
      </div>
      <p className="text-sm text-[#444653] mb-5 leading-relaxed">
        Receive concise statutory analyses, GST rulings, CBDT circulars, and strategic finance frameworks delivered every Thursday morning.
      </p>

      <form onSubmit={handleSubscribe} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="card-newsletter-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="Enter your corporate email address"
            className="flex-1 bg-white border border-[#c4c5d5] px-4 py-2.5 rounded-lg text-sm text-[#1a1b22] placeholder:text-slate-400 focus:outline-none focus:border-[#00288e] shadow-sm"
            required
          />
          <button
            id="card-newsletter-submit-button"
            type="submit"
            disabled={loading}
            className="bg-[#00288e] hover:bg-[#1e40af] text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-all shadow flex items-center justify-center gap-2 min-w-[140px]"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <CircularProgress size={16} color="inherit" />
                <span>Verifying...</span>
              </div>
            ) : (
              'Subscribe Now'
            )}
          </button>
        </div>
        <p className="text-[11px] text-[#757785]">
          Zero spam. Unsubscribe anytime with a single click.
        </p>
      </form>

      {feedback && (
        <div className={`mt-3 p-3 rounded-lg text-xs font-medium ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
          {feedback.message}
        </div>
      )}
    </div>
  );
};
