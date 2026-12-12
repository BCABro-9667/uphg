import type { CutoffRow } from '../data/candidates';
import { ENROLMENT_META } from '../data/meta';

interface CutoffTableProps {
  rows: readonly CutoffRow[];
}

export function CutoffTable({ rows }: CutoffTableProps) {
  return (
    <section aria-label="Category-wise Cut-off Marks" className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200">
        <h2 className="text-sm font-semibold text-slate-900">
          Category-wise Cut-off Marks (Final Result)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          District: {ENROLMENT_META.district} <span aria-hidden="true">·</span> Vertical &amp; Horizontal Category Cut-offs
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-600">
              <th scope="col" className="py-3 px-4 w-16 font-mono tabular-nums">
                Sl. No.
              </th>
              <th scope="col" className="py-3 px-4">
                Category
              </th>
              <th scope="col" className="py-3 px-4 text-right font-mono tabular-nums">
                Vacancies
              </th>
              <th scope="col" className="py-3 px-4 text-right font-mono tabular-nums">
                Selected
              </th>
              <th scope="col" className="py-3 px-4 text-right font-mono tabular-nums">
                Vertical Cut-off
              </th>
              <th scope="col" className="py-3 px-4 text-right font-mono tabular-nums">
                Freedom Fighter
              </th>
              <th scope="col" className="py-3 px-4 text-right font-mono tabular-nums">
                Ex-Servicemen
              </th>
              <th scope="col" className="py-3 px-4 text-right font-mono tabular-nums">
                Female
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map((row) => (
              <tr key={row.slNo} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-4 font-mono tabular-nums text-slate-500 text-xs">
                  {row.slNo}
                </td>
                <td className="py-3 px-4 font-semibold text-slate-900">
                  {row.category}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {row.vacancies}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                  {row.selectedCandidates}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {row.verticalCutoff}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                  {row.freedomFighterCutoff}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                  {row.exServicemenCutoff}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                  {row.femaleCutoff}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200">
        <p className="text-xs leading-relaxed text-slate-600">
          {ENROLMENT_META.cutoffNote}
        </p>
      </div>
    </section>
  );
}
