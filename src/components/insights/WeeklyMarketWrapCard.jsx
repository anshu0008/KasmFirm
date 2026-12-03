import React, { useState } from 'react';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import { KasmModal } from '../common/package';
import { KasmIcon } from '../common/package/components/KasmIcon';
import { weeklyMarketWrap } from '../../data/mockData';

export const WeeklyMarketWrapCard = () => {
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([weeklyMarketWrap.downloadContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = weeklyMarketWrap.downloadFileName;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <>
      <Card
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          bgcolor: '#131b2e',
          color: 'common.white',
          borderRadius: 2.5,
          border: '1px solid rgba(51, 65, 85, 0.9)',
          boxShadow: 'none',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 192,
            height: 192,
            borderRadius: '50%',
            bgcolor: 'rgba(0, 40, 142, 0.32)',
            filter: 'blur(48px)',
            pointerEvents: 'none',
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5, gap: 1 }}>
            <Typography
              sx={{
                bgcolor: '#D4AF37',
                color: '#131b2e',
                fontSize: 10,
                fontWeight: 800,
                px: 1.25,
                py: 0.5,
                borderRadius: 0.75,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              Exclusive PDF Digest
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#94a3b8' }}>Published Weekly</Typography>
          </Box>

          <Typography component="h3" sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, color: '#ffffff', mb: 1 }}>
            {weeklyMarketWrap.title}
          </Typography>
          <Typography sx={{ fontSize: { xs: 12, sm: 14 }, color: '#cbd5e1', lineHeight: 1.7, mb: 3 }}>
            {weeklyMarketWrap.description}
          </Typography>

          <Stack spacing={1} sx={{ mb: 3 }}>
            {weeklyMarketWrap.highlights.map((highlight) => (
              <Stack key={highlight} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box sx={{ color: '#D4AF37', display: 'inline-flex' }}>
                  <KasmIcon name="circle-check" size={16} />
                </Box>
                <Typography sx={{ fontSize: 12, color: '#cbd5e1' }}>{highlight}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            position: 'relative',
            zIndex: 1,
            mt: 'auto',
            pt: 2.5,
            borderTop: '1px solid rgba(51, 65, 85, 0.7)',
          }}
        >
          <Button
            variant="contained"
            fullWidth
            onClick={() => setPreviewOpen(true)}
            startIcon={<KasmIcon name="eye" size={16} />}
            sx={{
              bgcolor: '#D4AF37',
              color: '#131b2e',
              fontWeight: 800,
              borderRadius: '4px',
              px: 2.5,
              py: 1.25,
              height: 'auto',
              '&:hover': { bgcolor: '#e2c15a' },
            }}
          >
            Preview Document
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={handleDownload}
            startIcon={<KasmIcon name="download" size={16} />}
            sx={{
              color: '#ffffff',
              borderColor: 'rgba(255, 255, 255, 0.55)',
              fontWeight: 700,
              borderRadius: '4px',
              px: 2.5,
              py: 1.25,
              height: 'auto',
              '&:hover': {
                borderColor: '#ffffff',
                bgcolor: 'rgba(255, 255, 255, 0.10)',
              },
            }}
          >
            Download Brief
          </Button>
        </Stack>
      </Card>

      <KasmModal
        open={previewOpen}
        handleClose={() => setPreviewOpen(false)}
        title="KASM & Co. Weekly Market Wrap"
        secondaryHeader="Executive Statutory & Corporate Advisory Brief"
        maxWidth="md"
        readOnly
        dialogContent={
          <Stack spacing={3}>
            {weeklyMarketWrap.chapters.map((chapter, index) => (
              <Box
                key={chapter.number}
                sx={{
                  pb: index < weeklyMarketWrap.chapters.length - 1 ? 2 : 0,
                  borderBottom: index < weeklyMarketWrap.chapters.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: 'primary.main',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  Chapter {chapter.number}
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: 16, mt: 0.5 }}>{chapter.title}</Typography>
                <Typography sx={{ fontSize: 12, mt: 0.5, color: 'text.secondary', lineHeight: 1.7 }}>
                  {chapter.content}
                </Typography>
              </Box>
            ))}
          </Stack>
        }
      />
    </>
  );
};
