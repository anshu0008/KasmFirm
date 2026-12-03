import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Card, Typography } from '@mui/material';
import { KasmIcon } from '../common/package/components/KasmIcon';
import { marketingCardPadding, marketingCardSx } from '../layout/publicRhythm';
import { resolveAuthor } from '../../utils/resolveAuthor';

export const DailyTakeCard = ({ insight }) => {
  const author = resolveAuthor(insight?.author);

  return (
    <Card
      elevation={0}
      component="article"
      sx={{
        ...marketingCardSx,
        p: marketingCardPadding,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        '&:hover': {
          borderColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(142, 162, 232, 0.45)' : 'rgba(0, 40, 142, 0.30)',
        },
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.5 }}>
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              bgcolor: 'secondary.light',
              color: 'primary.main',
              px: 1,
              py: 0.25,
              borderRadius: 1,
            }}
          >
            {insight.category}
          </Typography>
          <Typography sx={{ fontSize: 11, color: 'text.disabled', fontWeight: 500 }}>
            {new Date(insight.publishAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Typography>
        </Box>

        <Typography
          component="h4"
          sx={{
            fontWeight: 800,
            fontSize: { xs: 14, sm: 16 },
            mb: 1,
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
          sx={{
            fontSize: 12,
            color: 'text.secondary',
            lineHeight: 1.6,
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {insight.summary}
        </Typography>
      </Box>

      <Box
        sx={{
          mt: 'auto',
          pt: 1.5,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          minWidth: 0,
        }}
      >
        <Typography
          sx={{
            fontSize: 11,
            color: 'text.secondary',
            fontStyle: 'italic',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
        >
          By {author.name}
        </Typography>
        <Typography
          component={Link}
          to={`/insights/${insight.slug}`}
          sx={{
            color: 'primary.main',
            fontWeight: 800,
            fontSize: 12,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            flexShrink: 0,
          }}
        >
          Analysis
          <KasmIcon name="arrow-right" size={14} />
        </Typography>
      </Box>
    </Card>
  );
};
