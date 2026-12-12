import { ENROLMENT_META } from '../data/meta';
import { UpHomeguardEmblem } from './UpHomeguardEmblem';

export function Header() {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Left side: UP Homeguard logo + enrolment title */}
        <div className="flex items-center gap-3.5 min-w-0">
          <UpHomeguardEmblem size="md" />
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 truncate">
              {ENROLMENT_META.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 truncate">
              {ENROLMENT_META.boardHindi} <span aria-hidden="true">·</span> Final Merit Result
            </p>
          </div>
        </div>

        {/* Right side: District & selection details */}
        <div className="text-left sm:text-right shrink-0">
          <p className="text-sm font-medium text-slate-900">
            District: {ENROLMENT_META.district}
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {ENROLMENT_META.totalSelected} Selected Candidates <span aria-hidden="true">·</span> Order of Merit
          </p>
        </div>
      </div>
    </header>
  );
}
