import React, { useState } from 'react';
import { Button, InputBase } from '@mui/material';
import { KasmAlert, KasmBox, KasmButton, KasmIcon, KasmInput, KasmStack, KasmTypography } from './package';
import { api } from '../../services/api';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import { marketingCardSx } from '../layout/publicRhythm';

export const NewsletterSubscribeForm = ({
  variant = 'card',
  source = 'General Form',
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

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (feedback) setFeedback(null);
  };

  if (variant === 'hero') {
    return (
      <KasmBox sx={{ width: '100%', maxWidth: 460 }}>
        <KasmBox
          component="form"
          onSubmit={handleSubscribe}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 1,
            alignItems: { xs: 'stretch', sm: 'center' },
            bgcolor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(26, 35, 54, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            p: 0.75,
            borderRadius: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: (theme) =>
              theme.palette.mode === 'dark'
                ? '0px 8px 24px rgba(0, 0, 0, 0.35)'
                : '0px 8px 24px rgba(15, 23, 42, 0.08)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <InputBase
            id="hero-newsletter-input"
            name="hero-newsletter-email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="Enter corporate email for weekly brief..."
            fullWidth
            required
            inputProps={{ 'aria-label': 'Corporate email for weekly brief' }}
            sx={{
              flex: 1,
              minWidth: 0,
              px: 1.5,
              py: 0.75,
              fontSize: 14,
              color: 'text.primary',
              '& input::placeholder': {
                color: 'text.secondary',
                opacity: 0.85,
              },
            }}
          />
          <Button
            id="hero-newsletter-submit-button"
            type="submit"
            variant="contained"
            disabled={loading}
            endIcon={!loading ? <KasmIcon name="arrow-right" size={16} /> : undefined}
            sx={{
              borderRadius: '4px',
              px: 2.5,
              py: 1,
              height: 'auto',
              fontWeight: 700,
              fontSize: 13,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {loading ? 'Verifying...' : 'Subscribe'}
          </Button>
        </KasmBox>
        {feedback && (
          <KasmTypography
            sx={{
              fontSize: 12,
              mt: 1,
              fontWeight: 600,
              p: 1,
              borderRadius: 1,
              color: feedback.type === 'success' ? 'success.dark' : 'error.dark',
              bgcolor: feedback.type === 'success' ? 'success.light' : 'error.light',
            }}
          >
            {feedback.message}
          </KasmTypography>
        )}
      </KasmBox>
    );
  }

  if (variant === 'inline') {
    return (
      <KasmBox>
        <KasmBox
          component="form"
          onSubmit={handleSubscribe}
          sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}
        >
          <KasmInput
            id="inline-newsletter-input"
            name="inline-newsletter-email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="Enter your email"
            fullWidth
            size="small"
            required
            ariaLabel="Email address"
          />
          <KasmButton
            id="inline-newsletter-submit-button"
            type="submit"
            variant="contained"
            size="small"
            loading={loading}
            disabled={loading}
            minWidth={70}
          >
            Join
          </KasmButton>
        </KasmBox>
        {feedback && (
          <KasmTypography
            sx={{
              fontSize: 12,
              mt: 1,
              color: feedback.type === 'success' ? 'success.main' : 'error.main',
            }}
          >
            {feedback.message}
          </KasmTypography>
        )}
      </KasmBox>
    );
  }

  return (
    <KasmBox
      sx={{
        ...marketingCardSx,
        p: { xs: 3, sm: 4 },
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, #1a2336 0%, #151c2e 100%)'
            : 'linear-gradient(135deg, #eef2f7 0%, #dae2fd 100%)',
      }}
    >
      <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
        <KasmBox
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1.5,
            bgcolor: 'secondary.light',
            color: 'primary.main',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <KasmIcon name="mail-check" size={20} />
        </KasmBox>
        <KasmBox>
          <KasmTypography sx={{ fontWeight: 800, fontSize: 18 }}>The Weekly Ledger Brief</KasmTypography>
          <KasmTypography sx={{ fontSize: 12, color: 'text.secondary' }}>
            Curated by Senior Chartered Accountants
          </KasmTypography>
        </KasmBox>
      </KasmStack>

      <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', mb: 2.5, lineHeight: 1.7 }}>
        Receive concise statutory analyses, GST rulings, CBDT circulars, and strategic finance frameworks delivered
        every Thursday morning.
      </KasmTypography>

      <KasmBox component="form" onSubmit={handleSubscribe}>
        <KasmStack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{ alignItems: { xs: 'stretch', sm: 'flex-start' }, mb: 1 }}
        >
          <KasmInput
            id="card-newsletter-input"
            name="card-newsletter-email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="Enter your corporate email address"
            fullWidth
            size="small"
            required
            ariaLabel="Corporate email address"
          />
          <KasmButton
            id="card-newsletter-submit-button"
            type="submit"
            variant="contained"
            size="small"
            loading={loading}
            disabled={loading}
            minWidth={140}
          >
            {loading ? 'Verifying...' : 'Subscribe Now'}
          </KasmButton>
        </KasmStack>
        <KasmTypography sx={{ fontSize: 11, color: 'text.disabled' }}>
          Zero spam. Unsubscribe anytime with a single click.
        </KasmTypography>
      </KasmBox>

      {feedback && (
        <KasmBox sx={{ mt: 1.5 }}>
          <KasmAlert severity={feedback.type === 'success' ? 'success' : 'error'}>
            {feedback.message}
          </KasmAlert>
        </KasmBox>
      )}
    </KasmBox>
  );
};
