// KasmSnackbar.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React, { useEffect, useRef } from 'react';
import { Snackbar, Grow } from '@mui/material';
import KasmAlert from './KasmAlert';

const DEFAULT_AUTO_HIDE_DURATION = 4000;
const DEFAULT_ANCHOR_ORIGIN = { vertical: 'top', horizontal: 'center' };

const KasmSnackbar = ({
  open,
  message,
  onClose,
  autoHideDuration = DEFAULT_AUTO_HIDE_DURATION,
  anchorOrigin = DEFAULT_ANCHOR_ORIGIN,
  variant = 'filled',
  color,
  id,
}) => {
  const alertRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => e.key === 'Escape' && open && onClose?.();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <Snackbar
      id={id}
      open={open}
      onClose={onClose}
      autoHideDuration={autoHideDuration}
      anchorOrigin={anchorOrigin}
      slots={{
        transition: Grow,
      }}
      slotProps={{
        transition: {
          nodeRef: alertRef,
        },
      }}
    >
      <KasmAlert
        type="snackbarMessage"
        ref={alertRef}
        message={message}
        variant={variant}
        color={color}
      />
    </Snackbar>
  );
};

export default KasmSnackbar;
