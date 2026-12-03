import React, { useState } from 'react';
import { Box, Card, IconButton, Stack, Typography } from '@mui/material';
import { KasmIcon } from './package/components/KasmIcon';
import { testimonials } from '../../data/mockData';
import { marketingCardSx } from '../layout/publicRhythm';

export const TestimonialCarousel = () => {
  const [index, setIndex] = useState(0);
  const count = testimonials.length;
  const item = testimonials[index];

  const show = (nextIndex) => {
    setIndex((nextIndex + count) % count);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + 1);
    }
  };

  return (
    <Card
      elevation={0}
      component="section"
      aria-roledescription="carousel"
      aria-label="Client comments"
      onKeyDown={handleKeyDown}
      sx={{
        ...marketingCardSx,
        p: { xs: 3, sm: 4 },
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 20,
          right: 20,
          color: 'secondary.light',
          pointerEvents: 'none',
          opacity: 0.9,
        }}
        aria-hidden="true"
      >
        <KasmIcon name="quote" size={48} />
      </Box>

      <Box
        component="blockquote"
        sx={{
          position: 'relative',
          zIndex: 1,
          m: 0,
          minHeight: { xs: '19rem', sm: '11.5rem' },
          pr: 7,
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: 14, sm: 16 },
            color: 'text.primary',
            fontStyle: 'italic',
            lineHeight: 1.7,
            fontWeight: 500,
          }}
          aria-live="polite"
          aria-atomic="true"
        >
          “{item.quote}”
        </Typography>
      </Box>

      <Stack
        direction="row"
        spacing={2}
        sx={{ position: 'relative', zIndex: 1, mt: 3, alignItems: 'center', minHeight: '4.75rem' }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontWeight: 800,
            display: 'grid',
            placeItems: 'center',
            fontSize: 14,
            flexShrink: 0,
          }}
          aria-hidden="true"
        >
          {item.initials}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 16 }}>{item.name}</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{item.role}</Typography>
          <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>{item.location}</Typography>
        </Box>
      </Stack>

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          mt: 'auto',
          pt: 2,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <IconButton aria-label="Previous comment" onClick={() => show(index - 1)} size="small">
            <KasmIcon name="chevron-left" size={20} />
          </IconButton>
          <IconButton aria-label="Next comment" onClick={() => show(index + 1)} size="small">
            <KasmIcon name="chevron-right" size={20} />
          </IconButton>
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary', pl: 0.5 }} aria-hidden="true">
            {index + 1} / {count}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={0} role="group" aria-label="Comment position" sx={{ alignItems: 'center' }}>
          {testimonials.map((testimonial, dotIndex) => {
            const active = dotIndex === index;
            return (
              <Box
                key={testimonial.id}
                component="button"
                type="button"
                onClick={() => show(dotIndex)}
                aria-label={`Show comment ${dotIndex + 1} of ${count}, ${testimonial.name}`}
                aria-current={active ? 'true' : undefined}
                sx={{
                  width: 24,
                  height: 24,
                  border: 0,
                  background: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 0,
                }}
              >
                <Box
                  sx={{
                    display: 'block',
                    borderRadius: 999,
                    bgcolor: active ? 'primary.main' : 'action.disabledBackground',
                    width: active ? 20 : 8,
                    height: 8,
                    transition: 'width 0.2s ease, background-color 0.2s ease',
                  }}
                />
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Card>
  );
};
