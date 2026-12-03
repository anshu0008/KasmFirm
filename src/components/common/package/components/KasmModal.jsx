// KasmModal.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React, { useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Zoom,
} from '@mui/material';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';
import KasmButton from './KasmButton';
import KasmGrid from './KasmGrid';
import KasmIconButton from './KasmIconButton';
import { ReactComponent as WarningAmberIcon } from '../assets/icons/triangle-alert.svg';
import { ReactComponent as CheckCircleIcon } from '../assets/icons/circle-check.svg';
import { ReactComponent as ErrorIcon } from '../assets/icons/circle-alert.svg';
import { ReactComponent as CloseIcon } from '../assets/icons/x.svg';
import { ReactComponent as InfoIcon } from '../assets/icons/info.svg';
import KasmDivider from './KasmDivider';
import { ReactComponent as UndoIcon } from '../assets/icons/undo.svg';
import { ReactComponent as SaveIcon } from '../assets/icons/save.svg';

/**
 * KasmModal - A configurable dialog/modal component
 *
 * @component
 * @description
 * KasmModal wraps MUI Dialog with a standardized layout: title bar with optional status icon,
 * secondary header, info banner, scrollable content area (KasmGrid), and action buttons.
 * Supports read-only mode, custom actions, and status indicators.
 *
 * @param {string} [id] - Custom id prefix for all modal elements (falls back to slugified title)
 * @param {function} handleClose - Close handler called on close/cancel click, outside click, or Escape
 * @param {boolean} open - Controls dialog visibility
 * @param {function} [onSave] - Save/submit handler for the primary action button
 * @param {function} [onReset] - Reset handler (shown when showReset is true)
 * @param {React.ReactNode} dialogContent - Content rendered inside the dialog body
 * @param {React.ReactNode} title - Dialog title content
 * @param {string} [closeButtonAriaLabel] - Accessible label for the close button
 * @param {boolean} [showCloseButton=true] - If false, hides the title-bar close button and blocks outside click / Escape (blocking dialogs)
 * @param {boolean} [closeDisabled=false] - If true, disables the title-bar close button and blocks outside click / Escape
 * @param {string} [secondaryHeader=''] - Subtitle text below the title
 * @param {string} [infoText=''] - Informational banner text shown above content
 * @param {boolean} [actionShow=true] - If true, shows the action buttons footer
 * @param {boolean} [showReset=false] - If true, shows a reset button
 * @param {boolean} [isEditMode=false] - If true, primary button shows "Update" instead of "Save"
 * @param {boolean} [readOnly=false] - If true, shows only a close button in actions
 * @param {string} [maxWidth='sm'] - MUI Dialog maxWidth: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
 * @param {boolean} [fullScreen=false] - If true, Dialog renders full screen
 * @param {React.ReactNode} [actions] - Custom action buttons (replaces default Save/Cancel)
 * @param {boolean} [showStatus=false] - If true, shows a status icon next to the title
 * @param {string} [status='completed'] - Status type: 'completed' | 'pending' | 'failed'
 * @param {boolean} [titleEllipsis=false] - If true, keeps the title on one line and truncates it with an ellipsis (full title shown in a tooltip only when truncated). Use for titles built from user data such as attribute names.
 *
 * @returns {React.ReactElement|null} A dialog element, or null if no title and no content
 */

const MODEL_STATUS_ICONS = {
  completed: {
    icon: CheckCircleIcon,
    color: (theme) => theme?.palette?.success?.main,
  },
  pending: {
    icon: WarningAmberIcon,
    color: (theme) => theme?.palette?.warning?.main,
  },
  failed: {
    icon: ErrorIcon,
    color: (theme) => theme?.palette?.error?.main,
  },
};

// Utility to generate WCAG-safe slug
const slugify = (str = '') =>
  str
    ?.toLowerCase()
    ?.replace(/[^a-z0-9]+/g, '-')
    ?.replace(/(^-|-$)/g, '');

const KasmModal = ({
  id,
  handleClose,
  open,
  onSave = () => {},
  onReset = () => {},
  dialogContent,
  title,
  secondaryHeader = '',
  infoText = '',
  actionShow = true,
  showReset = false,
  isEditMode = false,
  readOnly = false,
  maxWidth = 'sm',
  fullScreen = false,
  actions,
  closeButtonAriaLabel = 'Close',
  showCloseButton = true,
  closeDisabled = false,
  showStatus = false,
  status = 'completed',
  titleEllipsis = false,
}) => {
  // Set the native tooltip at hover time, only when the title is actually
  // truncated. Measuring on hover (instead of on mount) is reliable here
  // because the Dialog portal mounts its content after the first render.
  const handleTitleMouseOver = useCallback(
    (event) => {
      const element = event?.currentTarget;
      if (!element) {
        return;
      }
      const isTruncated = element.scrollWidth > element.clientWidth;
      element.title = isTruncated && typeof title === 'string' ? title : '';
    },
    [title]
  );
  const handleDialogClose = useCallback(() => {
    if (showCloseButton && !closeDisabled) {
      handleClose();
    }
  }, [showCloseButton, closeDisabled, handleClose]);

  if (!title && !dialogContent) return null;

  const idSlug = id ?? slugify(typeof title === 'string' ? title : 'modal');
  const statusInfo = MODEL_STATUS_ICONS[status];

  return (
    <Dialog
      open={open}
      fullWidth
      fullScreen={fullScreen}
      maxWidth={maxWidth}
      slots={{ transition: Zoom }}
      aria-labelledby={`modal-title-${idSlug}`}
      aria-describedby={`modal-content-${idSlug}`}
      onClose={handleDialogClose}
    >
      <DialogTitle
        id={`modal-title-${idSlug}`}
        sx={{
          display: 'flex',
          alignItems: 'start',
          flexDirection: 'column',
          py: 1.5,
          px: 3,
        }}
      >
        <KasmBox
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <KasmBox
            sx={{
              display: 'flex',
              alignItems: 'center',
              ...(titleEllipsis ? { minWidth: 0, flex: 1, mr: 1 } : {}),
            }}
          >
            {showStatus && statusInfo && (
              <KasmBox
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: (theme) => statusInfo?.color(theme),
                  mr: 1,
                }}
                id={`modal-status-${idSlug}`}
              >
                <statusInfo.icon />
              </KasmBox>
            )}

            {titleEllipsis ? (
              // Native browser tooltip, only when the title is truncated.
              <KasmTypography
                variant="h3"
                ellipsis
                title=""
                onMouseOver={handleTitleMouseOver}
              >
                {title}
              </KasmTypography>
            ) : (
              <KasmTypography variant="h3">{title}</KasmTypography>
            )}
          </KasmBox>
          {showCloseButton && (
            <KasmIconButton
              id={`modal-close-btn-${idSlug}`}
              onClick={handleClose}
              size="medium"
              title="Close"
              aria-label={closeButtonAriaLabel}
              disabled={closeDisabled}
            >
              <CloseIcon style={{ height: '18px', width: '18px' }} />
            </KasmIconButton>
          )}
        </KasmBox>
        {secondaryHeader?.trim()?.length > 0 && (
          <KasmTypography variant="body2" color="text.secondary">
            {secondaryHeader}
          </KasmTypography>
        )}
      </DialogTitle>

      <KasmDivider />

      <DialogContent id={`modal-content-${idSlug}`} sx={{ px: 3, py: 2 }}>
        {infoText?.trim()?.length > 0 && (
          <KasmBox
            sx={{
              backgroundColor: (theme) =>
                theme?.palette?.background?.infoBackground,
              color: (theme) => theme?.palette?.skyBlue?.icon,
              p: 1.5,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mb: 2,
              '& svg': {
                width: '20px',
                height: '20px',
                fill: 'currentColor',
              },
            }}
          >
            <InfoIcon />
            <KasmTypography variant="subtitle1">
              {infoText}
            </KasmTypography>
          </KasmBox>
        )}

        <KasmGrid container columnSpacing={2} rowSpacing={1}>
          {dialogContent}
        </KasmGrid>
      </DialogContent>

      <KasmDivider />

      {actionShow && !readOnly && (
        <DialogActions
          id={`modal-actions-${idSlug}`}
          sx={{ py: 2, px: 3, justifyContent: 'flex-end' }}
        >
          {actions ? (
            actions
          ) : (
            <>
              {showReset && (
                <KasmButton
                  startIcon={<UndoIcon width={18} height={18} />}
                  id={`modal-reset-btn-${idSlug}`}
                  onClick={onReset}
                  variant="outlined"
                >
                  Reset
                </KasmButton>
              )}

              <KasmButton
                startIcon={<CloseIcon width={18} height={18} />}
                id={`modal-cancel-btn-${idSlug}`}
                onClick={handleClose}
                variant="outlined"
              >
                Cancel
              </KasmButton>

              <KasmButton
                startIcon={<SaveIcon width={18} height={18} />}
                id={`modal-save-btn-${idSlug}`}
                onClick={onSave}
                variant="contained"
              >
                {isEditMode ? 'Update' : 'Save'}
              </KasmButton>
            </>
          )}
        </DialogActions>
      )}

      {readOnly && actionShow && (
        <DialogActions
          id={`modal-readonly-actions-${idSlug}`}
          sx={{ py: 1.5, px: 3, justifyContent: 'flex-end' }}
        >
          <KasmButton
            startIcon={<CloseIcon width={18} height={18} />}
            id={`modal-readonly-close-${idSlug}`}
            onClick={handleClose}
            variant="outlined"
          >
            Close
          </KasmButton>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default KasmModal;

/**
 * ## Features
 * - Title bar with close button and optional status icon (completed/pending/failed)
 * - Secondary header for subtitles
 * - Info banner with icon for contextual messages
 * - Scrollable content area using KasmGrid
 * - Default action buttons: Cancel + Save/Update, with optional Reset
 * - Custom actions support via `actions` prop
 * - Read-only mode shows only a Close button
 * - Backdrop click does not close the dialog (intentional UX)
 * - WCAG compliant with aria-labelledby and aria-describedby
 * - Auto-generated WCAG-safe id slugs for all interactive elements
 *
 * ## Examples
 *
 * ```jsx
 * // Basic modal
 * <KasmModal
 *   open={isOpen}
 *   handleClose={() => setIsOpen(false)}
 *   title="Create Record"
 *   dialogContent={<MyForm />}
 *   onSave={handleSave}
 * />
 *
 * // Edit mode with status
 * <KasmModal
 *   open={isOpen}
 *   handleClose={handleClose}
 *   title="Edit Model"
 *   isEditMode
 *   showStatus
 *   status="pending"
 *   dialogContent={<EditForm />}
 *   onSave={handleUpdate}
 * />
 *
 * // Read-only view
 * <KasmModal
 *   open={isOpen}
 *   handleClose={handleClose}
 *   title="View Details"
 *   readOnly
 *   dialogContent={<DetailView />}
 * />
 * ```
 */
