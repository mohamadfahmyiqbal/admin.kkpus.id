import React from 'react';
import TablePagination from "../../../../../components/ui/TablePagination";

const ArisanBatchPagination = ({
  currentPage,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <TablePagination
      currentPage={currentPage}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={onPageChange}
      entityLabel="data"
      ariaLabel="Pagination arisan batch"
    />
  );
};

export default ArisanBatchPagination;