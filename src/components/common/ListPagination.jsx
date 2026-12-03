import React from 'react';
import { KasmPagination } from './package';

const SMALLEST_PAGE = 10;

// Page controls for the admin tables. Hidden while the whole list fits on the smallest page.
export const ListPagination = ({ paged, ariaLabel = 'Table pagination' }) => {
  if (paged.total <= SMALLEST_PAGE) return null;
  return (
    <KasmPagination
      page={paged.page}
      count={paged.pageCount}
      pageSize={paged.pageSize}
      totalItems={paged.total}
      pageSizeOptions={[10, 25, 50, 100]}
      onPageChange={(_event, nextPage) => paged.setPage(nextPage)}
      onPageSizeChange={paged.setPageSize}
      ariaLabel={ariaLabel}
    />
  );
};
