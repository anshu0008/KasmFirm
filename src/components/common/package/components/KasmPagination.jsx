// KasmPagination.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';

import { ReactComponent as LeftArrowIcon } from '../assets/LeftArrowIcon.svg';
import { ReactComponent as RightArrowIcon } from '../assets/RightArrowIcon.svg';

import KasmBox from './KasmBox';
import KasmGrid from './KasmGrid';
import KasmIconButton from './KasmIconButton';
import KasmTypography from './KasmTypography';
import KasmDropdownInput from './KasmDropdownInput';
/**
 * KasmPagination - A flexible pagination component built to match design system
 *
 * Supports both controlled and uncontrolled modes, with customizable page size options
 *
 * @param {Object} props
 * @param {number} props.page - Current page number (1-indexed) - for controlled mode
 * @param {number} props.defaultPage - Default page number (1-indexed) - for uncontrolled mode
 * @param {Function} props.onPageChange - Callback when page changes: (event, newPage) => void
 * @param {number} props.count - Total number of pages
 * @param {number} props.pageSize - Current page size - for controlled mode
 * @param {number} props.defaultPageSize - Default page size - for uncontrolled mode
 * @param {Function} props.onPageSizeChange - Callback when page size changes: (newPageSize) => void
 * @param {number[]} props.pageSizeOptions - Array of page size options (default: [10, 25, 50, 100])
 * @param {boolean} props.showPageSizeSelector - Whether to show page size selector (default: true)
 * @param {boolean} props.showPageInfo - Whether to show page info text (default: true)
 * @param {number} props.totalItems - Total number of items (for displaying info)
 * @param {number} props.itemsPerPage - Items per page (for displaying info)
 * @param {number} props.currentPage - Current page (for displaying info)
 * @param {number} props.selectedItems - Number of selected items (for displaying selection count)
 * @param {number} props.totalSelectableItems - Total number of selectable items (for displaying selection count)
 * @param {boolean} props.showSelectedInfo - Whether to show selected items count instead of page info (default: false)
 * @param {string} props.className - Additional CSS class name
 * @param {Object} props.sx - Additional sx styles
 * @param {string} props.ariaLabel - ARIA label for pagination
 * @param {string} props.ariaLabelPageSize - ARIA label for page size selector
 */
const KasmPagination = ({
  // Controlled page
  page: controlledPage,
  onPageChange,

  // Uncontrolled page
  defaultPage = 1,

  // Page count
  count,

  // Controlled page size
  pageSize: controlledPageSize,
  onPageSizeChange,

  // Uncontrolled page size
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100, 5000],

  // Display options
  showPageSizeSelector = true,
  showPageInfo = true,
  totalItems,
  itemsPerPage,
  currentPage,
  selectedItems,
  totalSelectableItems,
  showSelectedInfo = false,

  // Accessibility
  ariaLabel = 'Table pagination',
  ariaLabelPageSize = 'Items per page',

  // Styles
  className,
  sx,
}) => {
  const theme = useTheme();
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);

  // Determine if controlled or uncontrolled
  const isPageControlled = controlledPage !== undefined;
  const isPageSizeControlled = controlledPageSize !== undefined;

  const currentPageValue = isPageControlled ? controlledPage : internalPage;
  const currentPageSize = isPageSizeControlled
    ? controlledPageSize
    : internalPageSize;

  // Calculate page count if not provided
  const pageCount =
    count ||
    (totalItems && currentPageSize
      ? Math.ceil(totalItems / currentPageSize)
      : 1);

  // Calculate display values
  const displayItemsPerPage = itemsPerPage || currentPageSize;
  const displayCurrentPage = currentPage || currentPageValue;
  const displayTotalItems = totalItems || pageCount * currentPageSize;

  const startItem =
    displayTotalItems > 0
      ? (displayCurrentPage - 1) * displayItemsPerPage + 1
      : 0;
  const endItem = Math.min(
    displayCurrentPage * displayItemsPerPage,
    displayTotalItems
  );

  const handlePageChange = (newPage) => {
    if (!isPageControlled) {
      setInternalPage(newPage);
    }
    onPageChange?.(null, newPage);
  };

  const handlePageSizeChange = (event) => {
    const newPageSize = Number(event.target.value);
    if (!isPageSizeControlled) {
      setInternalPageSize(newPageSize);
    }
    // Reset to first page when page size changes
    if (!isPageControlled) {
      setInternalPage(1);
    }
    onPageSizeChange?.(newPageSize);
  };

  // Generate page numbers to display (matching Figma design pattern)
  const getPageNumbers = () => {
    const pages = [];
    const totalPages = pageCount;
    const current = currentPageValue;

    if (totalPages <= 10) {
      // Show all pages if 10 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (current <= 4) {
        // Near the start: show 1, 2, 3, ..., 8, 9, 10
        for (let i = 2; i <= 3; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        for (let i = totalPages - 2; i <= totalPages; i++) {
          pages.push(i);
        }
      } else if (current >= totalPages - 3) {
        // Near the end: show 1, ..., 8, 9, 10
        pages.push('ellipsis');
        for (let i = totalPages - 2; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle: show 1, ..., current-1, current, current+1, ..., last
        pages.push('ellipsis');
        for (let i = current - 1; i <= current + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const isFirstPage = currentPageValue === 1;
  const isLastPage = currentPageValue === pageCount;

  if (pageCount <= 1 && !showPageSizeSelector && !showPageInfo) {
    return null;
  }

  const buttonSize = 32;
  const iconSize = 24;

  return (
    <KasmGrid
      container
      gap={2}
      className={className}
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        textWrap: 'wrap',
        width: '100%',
        px: 2,
        py: 1.5,
        borderTop: `1px solid ${theme.palette.grey?.[60] || theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        ...sx,
      }}
      role="navigation"
      aria-label={ariaLabel}
    >
      {/* ── LEFT Grid item: info / selection text ─────────────────────── */}
      <KasmGrid>
        {showSelectedInfo && selectedItems !== undefined ? (
          <KasmTypography
            variant="body2"
            sx={{ color: theme.palette.text.secondary }}
            aria-live="polite"
          >
            Selected {selectedItems} of{' '}
            {totalSelectableItems || displayTotalItems} items
          </KasmTypography>
        ) : showPageInfo && displayTotalItems > 0 ? (
          <KasmTypography
            variant="body2"
            sx={{ color: theme.palette.text.secondary }}
            aria-live="polite"
          >
            Showing {startItem} - {endItem} out of {displayTotalItems}
          </KasmTypography>
        ) : null}
      </KasmGrid>

      {/* Middle - Pagination controls */}
      {pageCount > 1 && (
        <KasmGrid>
          {/* KasmBox — tight inline row, no responsive reflow needed */}
          <KasmBox sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <KasmIconButton
              onClick={() => handlePageChange(currentPageValue - 1)}
              disabled={isFirstPage}
              size="small"
              aria-label="Previous page"
            >
              <LeftArrowIcon
                style={{ width: iconSize, height: iconSize }}
                fill="currentColor"
              />
            </KasmIconButton>

            {/* Page number buttons */}
            <KasmBox
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.25, // 2px gap between page buttons
              }}
            >
              {getPageNumbers().map((pageNum, index) => {
                if (pageNum === 'ellipsis') {
                  return (
                    <KasmBox
                      // eslint-disable-next-line react/no-array-index-key
                      key={`ellipsis-${index}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: buttonSize,
                        height: buttonSize,
                        color: theme.palette.text.secondary,
                      }}
                    >
                      <KasmTypography variant="subtitle1" component="span">
                        ...
                      </KasmTypography>
                    </KasmBox>
                  );
                }

                const isActive = pageNum === currentPageValue;

                return (
                  <KasmBox
                    key={pageNum}
                    component="button"
                    onClick={() => handlePageChange(pageNum)}
                    disabled={false}
                    aria-label={`Page ${pageNum}`}
                    aria-current={isActive ? 'page' : undefined}
                    sx={{
                      typography: 'subtitle1',
                      width: buttonSize,
                      height: buttonSize,
                      padding: 0,
                      border: 'none',
                      borderRadius: isActive ? '4px' : '8px',
                      backgroundColor: isActive
                        ? theme.palette.primary.main
                        : 'transparent',
                      color: isActive
                        ? theme.palette.primary.contrastText
                        : theme.palette.text.secondary,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background-color 0.2s, color 0.2s',
                      '&:hover': {
                        backgroundColor: isActive
                          ? theme.palette.primary.dark
                          : theme.palette.action.hover,
                        color: isActive
                          ? theme.palette.primary.contrastText
                          : theme.palette.text.primary,
                      },
                      '&:focus-visible': {
                        outline: `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: '2px',
                      },
                      '&:disabled': {
                        cursor: 'not-allowed',
                        opacity: 0.5,
                      },
                    }}
                  >
                    {pageNum}
                  </KasmBox>
                );
              })}
            </KasmBox>

            {/* Next page button */}
            <KasmIconButton
              onClick={() => handlePageChange(currentPageValue + 1)}
              disabled={isLastPage}
              size="small"
              aria-label="Next page"
            >
              <RightArrowIcon
                style={{ width: iconSize, height: iconSize }}
                fill="currentColor"
              />
            </KasmIconButton>
          </KasmBox>
        </KasmGrid>
      )}

      {/* Right side - Page size selector */}
      {showPageSizeSelector && (
        <KasmGrid>
          {/* KasmBox — simple label + dropdown pair, no reflow needed */}
          <KasmBox
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              '#page-size-selector': {
                maxWidth: '60px',
              },
            }}
          >
            <KasmTypography variant="body2">Show :</KasmTypography>
            <KasmDropdownInput
              id="page-size-selector"
              name="page-size"
              styleVariant="dropdown-shadow-none"
              value={currentPageSize}
              onChange={handlePageSizeChange}
              options={pageSizeOptions.map((option) => ({
                value: option,
                label: `${option} rows`,
              }))}
              aria-label={ariaLabelPageSize}
              size="small"
            />
          </KasmBox>
        </KasmGrid>
      )}
    </KasmGrid>
  );
};

export default KasmPagination;
