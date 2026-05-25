'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Card } from './Card';
import { Input } from './Input';
import { EmptyState } from './EmptyState';

interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  filterKey?: keyof T; // Used for client-side search
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  pageSize?: number;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  searchPlaceholder = 'Search records...',
  pageSize = 5
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Client-side search filtering
  const filteredData = data.filter((row) => {
    if (!search) return true;
    return columns.some((col) => {
      if (!col.filterKey) return false;
      const val = row[col.filterKey as string];
      if (val === undefined || val === null) return false;
      return String(val).toLowerCase().includes(search.toLowerCase());
    });
  });

  // Client-side pagination
  const totalPages = Math.ceil(filteredData.length / pageSize);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const hasSearchableColumns = columns.some((c) => c.filterKey);

  return (
    <div className="flex flex-col gap-4">
      {/* Search Input */}
      {hasSearchableColumns && data.length > 0 && (
        <div className="relative max-w-sm flex items-center">
          <Input
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-10"
          />
          <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
        </div>
      )}

      {/* Table Card */}
      <Card className="p-0 overflow-hidden border border-slate-100 dark:border-slate-900 shadow-xs">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-900">
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    className="px-6 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider select-none"
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rIdx) => (
                  <tr
                    key={row.id || rIdx}
                    className="border-b last:border-0 border-slate-100 dark:border-slate-900 hover:bg-slate-50/30 dark:hover:bg-slate-950/20 transition-colors"
                  >
                    {columns.map((col, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300"
                      >
                        {col.accessor(row)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="py-12">
                    <EmptyState
                      title="No records found"
                      description={
                        search 
                          ? `No results matched "${search}". Try refining your search query.` 
                          : 'This database is currently empty.'
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-900 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{(currentPage - 1) * pageSize + 1}</span> to{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {Math.min(currentPage * pageSize, filteredData.length)}
              </span>{' '}
              of <span className="font-semibold text-slate-800 dark:text-slate-200">{filteredData.length}</span> records
            </span>

            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
