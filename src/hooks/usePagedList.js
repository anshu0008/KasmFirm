import { useEffect, useMemo, useState } from 'react';

/**
 * Splits an already filtered list into pages.
 * Pass a resetKey (for example the search text and filters joined together) so the list goes
 * back to page 1 whenever the filter changes.
 */
export function usePagedList(items, { initialPageSize = 25, resetKey = '' } = {}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    setPage(1);
  }, [resetKey, pageSize]);

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  const pageItems = useMemo(
    () => items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [items, currentPage, pageSize],
  );

  return { pageItems, page: currentPage, pageSize, pageCount, total, setPage, setPageSize };
}
