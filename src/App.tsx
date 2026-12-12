import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CandidateTable } from './components/CandidateTable';
import { CutoffTable } from './components/CutoffTable';
import { Header } from './components/Header';
import { PinGate, type UnlockPayload } from './components/PinGate';
import type { CandidateRecord, CutoffRow } from './data/candidates';
import { ENROLMENT_META } from './data/meta';
import {
  candidatesToCsv,
  filterCandidates,
  paginateItems,
  sortCandidates,
  type SortDirection,
  type SortField,
} from './utils/registry';

const SESSION_TOKEN_KEY = 'uphg_2025_token';

type ActiveTab = 'merit' | 'cutoff';

export default function App() {
  const [candidates, setCandidates] = useState<CandidateRecord[] | null>(null);
  const [cutoffMarks, setCutoffMarks] = useState<CutoffRow[]>([]);
  const [restoringSession, setRestoringSession] = useState<boolean>(() => {
    try {
      return Boolean(sessionStorage.getItem(SESSION_TOKEN_KEY));
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('merit');
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('slNo');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [pageSize, setPageSize] = useState<number>(50);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Restore session if a valid token exists in sessionStorage
  useEffect(() => {
    let token: string | null = null;
    try {
      token = sessionStorage.getItem(SESSION_TOKEN_KEY);
    } catch {
      setRestoringSession(false);
      return;
    }
    if (!token) {
      setRestoringSession(false);
      return;
    }

    let cancelled = false;
    fetch('/api/registry', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setCandidates(data.candidates);
        setCutoffMarks(data.cutoffMarks);
      })
      .catch(() => {
        if (cancelled) return;
        try {
          sessionStorage.removeItem(SESSION_TOKEN_KEY);
        } catch {
          // Ignore storage error
        }
      })
      .finally(() => {
        if (!cancelled) setRestoringSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Press '/' to focus search quickly when unlocked
  useEffect(() => {
    if (!candidates) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        setActiveTab('merit');
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [candidates]);

  const filtered = useMemo(
    () => (candidates ? filterCandidates(candidates, query) : []),
    [candidates, query]
  );

  const sorted = useMemo(
    () => sortCandidates(filtered, sortField, sortDirection),
    [filtered, sortField, sortDirection]
  );

  const pagination = useMemo(
    () => paginateItems(sorted, currentPage, pageSize),
    [sorted, currentPage, pageSize]
  );

  const handleUnlock = (payload: UnlockPayload) => {
    try {
      sessionStorage.setItem(SESSION_TOKEN_KEY, payload.token);
    } catch {
      // Ignore storage errors
    }
    setCandidates(payload.candidates);
    setCutoffMarks(payload.cutoffMarks);
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
    if (activeTab !== 'merit') {
      setActiveTab('merit');
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const csv = candidatesToCsv(sorted);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'up-homeguard-enrolment-2025-shahjahanpur.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (restoringSession) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <p className="text-sm text-slate-500">Loading registry...</p>
      </main>
    );
  }

  if (!candidates) {
    return <PinGate onUnlock={handleUnlock} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Top Search & View Controls Bar */}
        <section
          aria-label="Search and view controls"
          className="flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="relative flex-1">
            <label htmlFor="candidate-search" className="sr-only">
              Search candidates by name, registration number, or serial number
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="candidate-search"
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search name, Reg. No., or Sl. No..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-14 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-colors"
            />
            {query ? (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                /
              </kbd>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0">
            {activeTab === 'merit' && (
              <div className="flex items-center gap-2">
                <label htmlFor="rows-per-page" className="text-xs text-slate-500 whitespace-nowrap">
                  Show
                </label>
                <select
                  id="rows-per-page"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none cursor-pointer"
                >
                  <option value={50}>50 rows</option>
                  <option value={100}>100 rows</option>
                  <option value={0}>All 720</option>
                </select>
              </div>
            )}

            <div
              role="tablist"
              aria-label="Result sections"
              className="inline-flex items-center p-1 rounded-lg bg-slate-200/70"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'merit'}
                onClick={() => setActiveTab('merit')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'merit'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Merit List ({candidates.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'cutoff'}
                onClick={() => setActiveTab('cutoff')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'cutoff'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cut-off Marks
              </button>
            </div>
          </div>
        </section>

        {activeTab === 'merit' ? (
          <CandidateTable
            query={query}
            pagination={pagination}
            totalFiltered={sorted.length}
            totalAll={candidates.length}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onPageChange={setCurrentPage}
            onClearSearch={() => handleSearchChange('')}
            onExportCsv={handleExportCsv}
          />
        ) : (
          <CutoffTable rows={cutoffMarks} />
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span>{ENROLMENT_META.titleHindi}</span>
        <span>{ENROLMENT_META.subtitle}</span>
      </footer>
    </div>
  );
}
