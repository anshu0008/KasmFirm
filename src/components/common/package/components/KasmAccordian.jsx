// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { ReactComponent as AccordianArrow } from '../assets/icons/chevron-down.svg';

import KasmTypography from './KasmTypography';
import KasmBox from './KasmBox';
import KasmNoDataPresent from './KasmNoDataPresent';

/**
 * KasmAccordian Component
 *
 * A reusable accordion wrapper component that displays children or empty state
 *
 * @param {string} title - Title text for accordion header
 * @param {React.ReactNode} children - Content to display (if no children, shows empty state)
 * @param {string} name - Name identifier for the accordion
 * @param {string} noDataMessage  - Message to show when no children (default: "No results to show for this execution")
 * @param {'small'|'medium'|'large'} size - Size variant: 'small' (400px), 'medium' (600px), 'large' (full width) - default: 'large'
 * @param {boolean} defaultExpanded - Initial expanded state (default: false)
 * @param {boolean} expanded - Controlled expanded state (default: undefined)
 * @param {boolean} disableGutters - Disable Accordion gutters so parent gap controls spacing (default: false)
 */
const KasmAccordian = ({
  id,
  title,
  children,
  name,
  noDataMessage = 'Add data to see details.',
  noDataTitle = 'No data found.',
  size = 'large',
  fullWidth = false,
  defaultExpanded = false,
  expanded = undefined,
  disableGutters = false,
  onChange,
}) => {
  // Prop guard - required props
  if (!title) {
    return null;
  }

  const hasContent = Boolean(children);

  // Define width based on size variant
  const getWidth = () => {
    switch (size) {
      case 'small':
        return '400px';
      case 'medium':
        return '600px';
      case 'large':
        return '800px';
      default:
        return '100%';
    }
  };

  // Generate unique IDs for ARIA attributes
  const accordionId =
    id || name || `accordion-${title.replace(/\s+/g, '-').toLowerCase()}`;
  const panelId = `${accordionId}-panel`;
  const headerId = `${accordionId}-header`;

  const accordionProps = {
    ...(expanded !== undefined ? { expanded } : { defaultExpanded }),
    ...(name && { id: name }),
    onChange,
  };

  return (
    <Accordion
      {...accordionProps}
      disableGutters={disableGutters}
      aria-label={title}
      sx={{
        width: fullWidth ? '100%' : getWidth(),
        maxWidth: '100%',
        borderRadius: '8px',
        boxShadow: 'none',
        border: (theme) => `1px solid ${theme.palette.divider}`,
        ...(disableGutters && { margin: 0 }),
        '&:before': {
          display: 'none',
        },
        ...(!disableGutters && {
          '&.Mui-expanded': {
            margin: 0,
          },
        }),
      }}
    >
      <AccordionSummary
        expandIcon={<AccordianArrow />}
        id={headerId}
        aria-controls={panelId}
        sx={{
          minHeight: '56px',
          borderRadius: expanded ? '8px 8px 0 0' : '8px',
          flexDirection: 'row-reverse',
          '&:hover': {
            outline: 'none',
          },
          '&:active': {
            outline: 'none',
          },
          '&:focus': {
            outline: 'none',
          },
          '&:focus-visible': {
            outline: (theme) => `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '2px',
          },
          '&.Mui-expanded': {
            minHeight: '56px',
          },
          '& .MuiAccordionSummary-content': {
            margin: '12px 0',
            marginLeft: '8px',
            '&.Mui-expanded': {
              margin: '12px 0',
              marginLeft: '8px',
            },
          },
          '& .MuiAccordionSummary-expandIconWrapper': {
            marginRight: 0,
            '&:focus': {
              outline: 'none',
            },
            '&:focus-visible': {
              outline: (theme) => `2px solid ${theme.palette.primary.main}`,
              outlineOffset: '2px',
              borderRadius: '4px',
            },
          },
        }}
      >
        <KasmTypography
          color={(theme) => theme.palette.text.primary}
          variant="subtitle1"
        >
          {title}
        </KasmTypography>
      </AccordionSummary>
      <AccordionDetails
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        sx={{
          padding: '24px 16px',
          borderRadius: '0 0 8px 8px',
          background: (theme) => theme.palette.background.paper,
        }}
      >
        {hasContent ? (
          <KasmBox>{children}</KasmBox>
        ) : (
          <KasmNoDataPresent
            title={noDataTitle}
            message={noDataMessage}
            variant="iconWithText"
            height="auto"
          />
        )}
      </AccordionDetails>
    </Accordion>
  );
};

export default KasmAccordian;
