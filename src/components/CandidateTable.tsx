import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Search, X } from 'lucide-react';
import type { CandidateRecord } from '../data/candidates';
import {
  splitHighlightSegments,
  type PaginationResult,
  type SortDirection,
  type SortField,
} from '../utils/registry';

interface CandidateTableProps {
  query: string;
  pagination: PaginationResult<CandidateRecord>;
  totalFiltered: number;
  totalAll: number;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onPageChange: (page: number) => void;
  onClearSearch: () => void;
  onExportCsv: () => void;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = splitHighlightSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <mark key={i} className="bg-amber-100 text-slate-900 rounded-xs px-0.5 font-semibold">
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: SortField;
  activeField: SortField;
  direction: SortDirection;
}) {
  if (field !== activeField) {
    return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
  }
  return direction === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-slate-900" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-slate-900" aria-hidden="true" />
  );
}

export function CandidateTable({
  query,
  pagination,
  totalFiltered,
  totalAll,
  sortField,
  sortDirection,
  onSort,
  onPageChange,
  onClearSearch,
  onExportCsv,
}: CandidateTableProps) {
  const hasQuery = query.trim().length > 0;

  return (
    <section aria-label="Selected Candidates Merit List" className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Summary bar */}
      <div className="px-3 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
        <p className="text-xs text-slate-600 tabular-nums min-w-0 truncate" aria-live="polite">
          {totalFiltered === 0 ? (
            <span>No matching candidates</span>
          ) : hasQuery ? (
            <span>
              <span className="font-semibold text-slate-900">{pagination.startIndex}–{pagination.endIndex}</span> of{' '}
              <span className="font-semibold text-slate-900">{totalFiltered}</span>{' '}
              <span className="hidden sm:inline">matching candidates (out of {totalAll})</span>
              <span className="sm:hidden">matches</span>
            </span>
          ) : (
            <span>
              <span className="hidden sm:inline">Showing </span>
              <span className="font-semibold text-slate-900">{pagination.startIndex}–{pagination.endIndex}</span> of{' '}
              <span className="font-semibold text-slate-900">{totalAll}</span>
              <span className="hidden sm:inline"> selected candidates</span>
            </span>
          )}
        </p>

        <div className="flex items-center gap-3 shrink-0">
          {hasQuery && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear search</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExportCsv}
            disabled={totalFiltered === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Empty state */}
      {pagination.items.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <div className="mx-auto h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            No candidates found
          </h2>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            No candidate matched &ldquo;{query.trim()}&rdquo;. Check the registration number, serial number, or name spelling.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Reset search
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
                <th scope="col" className="py-2.5 px-3 sm:px-5 w-16 sm:w-24">
                  <button
                    type="button"
                    onClick={() => onSort('slNo')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Sl. No.</span>
                    <SortIcon field="slNo" activeField={sortField} direction={sortDirection} />
                  </button>
                </th>
                <th scope="col" className="py-2.5 px-2.5 sm:px-5 w-36 sm:w-56">
                  <button
                    type="button"
                    onClick={() => onSort('regNo')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="sm:hidden">Reg. No.</span>
                    <span className="hidden sm:inline">Registration Number</span>
                    <SortIcon field="regNo" activeField={sortField} direction={sortDirection} />
                  </button>
                </th>
                <th scope="col" className="py-2.5 px-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => onSort('name')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Candidate Name</span>
                    <SortIcon field="name" activeField={sortField} direction={sortDirection} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {pagination.items.map((candidate) => (
                <tr
                  key={candidate.slNo}
                  className="hover:bg-slate-50/90 transition-colors"
                >
                  <td className="py-2.5 px-3 sm:px-5 font-mono tabular-nums text-xs text-slate-500">
                    <HighlightedText text={String(candidate.slNo)} query={query} />
                  </td>
                  <td className="py-2.5 px-2.5 sm:px-5 font-mono tabular-nums text-xs sm:text-sm font-medium text-slate-700 whitespace-nowrap">
                    <HighlightedText text={candidate.regNo} query={query} />
                  </td>
                  <td className="py-2.5 px-3 sm:px-5 font-medium text-slate-900">
                    <HighlightedText text={candidate.name} query={query} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination footer */}
      {pagination.totalPages > 1 && (
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50/60 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-600 font-mono tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              aria-label="Previous page"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              aria-label="Next page"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
