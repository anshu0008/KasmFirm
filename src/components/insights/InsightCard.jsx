import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Card, Stack, Typography } from '@mui/material';
import { KasmIcon } from '../common/package/components/KasmIcon';
import { marketingCardSx } from '../layout/publicRhythm';
import { resolveAuthor } from '../../utils/resolveAuthor';

const ellipsisSx = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  minWidth: 0,
};

export const InsightCard = ({ insight }) => {
  const author = resolveAuthor(insight?.author);

  return (
    <Card
      elevation={0}
      component="article"
      sx={{
        ...marketingCardSx,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        '&:hover': {
          borderColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(142, 162, 232, 0.45)' : 'rgba(0, 40, 142, 0.30)',
        },
      }}
    >
      <Box
        component={Link}
        to={`/insights/${insight.slug}`}
        sx={{
          display: 'block',
          position: 'relative',
          aspectRatio: '16 / 9',
          overflow: 'hidden',
          bgcolor: 'grey.40',
          flexShrink: 0,
          textDecoration: 'none',
          '& img': { transition: 'transform 0.45s ease' },
          '&:hover img': { transform: 'scale(1.05)' },
        }}
      >
        <Box
          component="img"
          src={insight.featuredImage}
          alt={insight.title}
          loading="lazy"
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {insight.category ? (
          <Typography
            sx={{
              position: 'absolute',
              left: 12,
              bottom: 12,
              display: 'inline-block',
              maxWidth: 'calc(100% - 24px)',
              bgcolor: 'rgba(19, 27, 46, 0.90)',
              color: 'common.white',
              fontSize: 10,
              fontWeight: 800,
              px: 1.25,
              py: 0.5,
              borderRadius: 1,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              ...ellipsisSx,
            }}
          >
            {insight.category}
          </Typography>
        ) : null}
      </Box>

      <Stack
        spacing={0}
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', color: 'text.secondary', mb: 1.25, flexShrink: 0 }}
        >
          <KasmIcon name="clock" size={14} />
          <Typography variant="caption" sx={{ fontWeight: 600, ...ellipsisSx }}>
            {insight.readTimeMinutes} min
          </Typography>
          <Typography variant="caption" aria-hidden="true">
            ·
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 500, ...ellipsisSx }}>
            {new Date(insight.publishAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Typography>
        </Stack>

        <Typography
          component="h3"
          sx={{
            fontWeight: 800,
            fontSize: 17,
            lineHeight: 1.35,
            mb: 1,
            minHeight: 48,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          <Box
            component={Link}
            to={`/insights/${insight.slug}`}
            sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
          >
            {insight.title}
          </Box>
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            lineHeight: 1.6,
            mb: 2,
            minHeight: 66,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {insight.summary}
        </Typography>

        <Box
          sx={{
            mt: 'auto',
            height: 52,
            pt: 1.5,
            borderTop: 1,
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            minWidth: 0,
            flexShrink: 0,
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0, flex: 1 }}>
            {author.avatar ? (
              <Box
                component="img"
                src={author.avatar}
                alt=""
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: 1,
                  borderColor: 'divider',
                  flexShrink: 0,
                }}
              />
            ) : (
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  bgcolor: 'secondary.light',
                  color: 'primary.main',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 12,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {author.initials}
              </Box>
            )}
            <Box sx={{ ...ellipsisSx, flex: 1 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 800, color: 'text.primary', display: 'block', ...ellipsisSx }}
              >
                {author.name}
              </Typography>
              {author.role ? (
                <Typography
                  sx={{ fontSize: 11, color: 'text.secondary', display: 'block', ...ellipsisSx }}
                >
                  {author.role}
                </Typography>
              ) : null}
            </Box>
          </Stack>
          <Typography
            component={Link}
            to={`/insights/${insight.slug}`}
            sx={{
              color: 'primary.main',
              fontSize: 12,
              fontWeight: 800,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            Read
            <KasmIcon name="arrow-right" size={14} />
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
};
