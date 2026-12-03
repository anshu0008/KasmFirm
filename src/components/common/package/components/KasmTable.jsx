// @ts-nocheck
/* eslint-disable react/prop-types */
/**
 * Slim compositional table for staff portal lists.
 * Density and chrome follow Solytics table styling (no TanStack features).
 */
import React, { createContext, useContext, useMemo } from 'react';
import KasmBox from './KasmBox';
import KasmCheckbox from './KasmCheckbox';

const MEDIUM_ROW_HEIGHT = 48;
const SMALL_ROW_HEIGHT = 40;
const MEDIUM_HEADER_HEIGHT = 44;
const SMALL_HEADER_HEIGHT = 36;
const SELECTION_COLUMN_WIDTH = 56;

const KasmTableContext = createContext({
  size: 'medium',
  stickyHeader: false,
  rowHeight: MEDIUM_ROW_HEIGHT,
  headerHeight: MEDIUM_HEADER_HEIGHT,
  cellPadding: '12px 16px',
});

const useKasmTableContext = () => useContext(KasmTableContext);

export const kasmTableCellSx = {
  px: 2,
  py: 1.5,
  borderBottom: 1,
  borderColor: 'grey.60',
  textAlign: 'left',
  verticalAlign: 'middle',
};

const KasmTable = React.forwardRef(function KasmTable(
  {
    children,
    minWidth,
    ariaLabel,
    size = 'medium',
    stickyHeader = false,
    sx,
    ...rest
  },
  ref
) {
  const isCompact = size === 'small';
  const contextValue = useMemo(
    () => ({
      size,
      stickyHeader,
      rowHeight: isCompact ? SMALL_ROW_HEIGHT : MEDIUM_ROW_HEIGHT,
      headerHeight: isCompact ? SMALL_HEADER_HEIGHT : MEDIUM_HEADER_HEIGHT,
      cellPadding: isCompact ? '8px 10px' : '12px 16px',
    }),
    [size, stickyHeader, isCompact]
  );

  return (
    <KasmTableContext.Provider value={contextValue}>
      <KasmBox sx={{ width: '100%', overflowX: 'auto', minWidth: 0 }}>
        <KasmBox
          ref={ref}
          component="table"
          aria-label={ariaLabel}
          sx={[
            {
              width: '100%',
              minWidth: minWidth || undefined,
              borderCollapse: 'separate',
              borderSpacing: 0,
            },
            ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
          ]}
          {...rest}
        >
          {children}
        </KasmBox>
      </KasmBox>
    </KasmTableContext.Provider>
  );
});

export const KasmTableHead = React.forwardRef(function KasmTableHead(
  { children, sx, ...rest },
  ref
) {
  return (
    <KasmBox ref={ref} component="thead" sx={sx} {...rest}>
      {children}
    </KasmBox>
  );
});

export const KasmTableBody = React.forwardRef(function KasmTableBody(
  { children, sx, ...rest },
  ref
) {
  return (
    <KasmBox ref={ref} component="tbody" sx={sx} {...rest}>
      {children}
    </KasmBox>
  );
});

export const KasmTableRow = React.forwardRef(function KasmTableRow(
  { children, selected = false, selectable = false, sx, ...rest },
  ref
) {
  const { rowHeight } = useKasmTableContext();

  return (
    <KasmBox
      ref={ref}
      component="tr"
      aria-selected={selectable || selected ? selected : undefined}
      sx={[
        {
          height: `${rowHeight}px`,
          cursor: selectable ? 'pointer' : 'default',
          '&:hover td, &:hover th': {
            bgcolor: 'action.hover',
          },
          ...(selected
            ? {
                '& td, & th': {
                  bgcolor: (theme) =>
                    theme.palette.selection?.main || theme.palette.action.selected,
                },
                '&:hover td, &:hover th': {
                  bgcolor: (theme) =>
                    theme.palette.selection?.main || theme.palette.action.selected,
                },
              }
            : null),
          '&:focus-visible': {
            outline: (theme) => `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '-2px',
          },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...rest}
    >
      {children}
    </KasmBox>
  );
});

export const KasmTableCell = React.forwardRef(function KasmTableCell(
  {
    children,
    header = false,
    align = 'left',
    colSpan,
    ellipsis = false,
    sx,
    ...rest
  },
  ref
) {
  const { stickyHeader, headerHeight, rowHeight, cellPadding } = useKasmTableContext();

  return (
    <KasmBox
      ref={ref}
      component={header ? 'th' : 'td'}
      data-kasm-table-cell=""
      colSpan={colSpan}
      sx={[
        {
          height: header ? `${headerHeight}px` : `${rowHeight}px`,
          padding: cellPadding,
          borderBottom: (theme) => `1px solid ${theme.palette.grey?.[60] || theme.palette.divider}`,
          textAlign: align,
          verticalAlign: 'middle',
          color: 'text.primary',
          ...(header
            ? {
                fontSize: 12,
                fontWeight: 700,
                color: 'text.primary',
                bgcolor: (theme) =>
                  theme.palette.background?.tableHeader || theme.palette.background.default,
                position: stickyHeader ? 'sticky' : 'relative',
                top: stickyHeader ? 0 : 'auto',
                zIndex: stickyHeader ? 2 : 'auto',
                whiteSpace: 'nowrap',
              }
            : {
                ...(ellipsis
                  ? {
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: 0,
                    }
                  : null),
              }),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...rest}
    >
      {children}
    </KasmBox>
  );
});

export const KasmTableCheckboxCell = React.forwardRef(function KasmTableCheckboxCell(
  {
    header = false,
    name,
    checked = false,
    indeterminate = false,
    disabled = false,
    onChange,
    onClick,
    ariaLabel,
    sticky = true,
    sx,
    ...rest
  },
  ref
) {
  const { stickyHeader, headerHeight, rowHeight, cellPadding } = useKasmTableContext();

  return (
    <KasmBox
      ref={ref}
      component={header ? 'th' : 'td'}
      data-kasm-table-cell=""
      sx={[
        {
          height: header ? `${headerHeight}px` : `${rowHeight}px`,
          padding: cellPadding,
          borderBottom: (theme) => `1px solid ${theme.palette.grey?.[60] || theme.palette.divider}`,
          width: SELECTION_COLUMN_WIDTH,
          minWidth: SELECTION_COLUMN_WIDTH,
          maxWidth: SELECTION_COLUMN_WIDTH,
          verticalAlign: 'middle',
          ...(sticky
            ? {
                position: 'sticky',
                left: 0,
                zIndex: header && stickyHeader ? 3 : 1,
              }
            : null),
          ...(header
            ? {
                top: stickyHeader ? 0 : 'auto',
                bgcolor: (theme) =>
                  theme.palette.background?.tableHeader || theme.palette.background.default,
              }
            : {
                bgcolor: 'background.paper',
              }),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...rest}
    >
      <KasmCheckbox
        name={name}
        checked={checked}
        indeterminate={indeterminate}
        disabled={disabled}
        onChange={onChange}
        onClick={onClick}
        ariaLabel={ariaLabel}
      />
    </KasmBox>
  );
});

KasmTable.displayName = 'KasmTable';
KasmTableHead.displayName = 'KasmTableHead';
KasmTableBody.displayName = 'KasmTableBody';
KasmTableRow.displayName = 'KasmTableRow';
KasmTableCell.displayName = 'KasmTableCell';
KasmTableCheckboxCell.displayName = 'KasmTableCheckboxCell';

export default KasmTable;
