import type { CandidateRecord } from '../data/candidates';

export const DEFAULT_PIN = '202501';
export const PIN_LENGTH = 6;

export type SortField = 'slNo' | 'regNo' | 'name';
export type SortDirection = 'asc' | 'desc';

export function isValidPinFormat(pin: string): boolean {
  return /^\d{6}$/.test(pin);
}

export function verifyPin(input: string, expectedPin: string = DEFAULT_PIN): boolean {
  if (!isValidPinFormat(input) || !isValidPinFormat(expectedPin)) {
    return false;
  }
  return input === expectedPin;
}

export function filterCandidates(
  candidates: readonly CandidateRecord[],
  rawQuery: string
): CandidateRecord[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return [...candidates];
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  return candidates.filter((candidate) => {
    const slText = String(candidate.slNo);
    const regLower = candidate.regNo.toLowerCase();
    const nameLower = candidate.name.toLowerCase();
    return tokens.every(
      (token) =>
        slText === token ||
        slText.includes(token) ||
        regLower.includes(token) ||
        nameLower.includes(token)
    );
  });
}

export function sortCandidates(
  candidates: readonly CandidateRecord[],
  field: SortField,
  direction: SortDirection
): CandidateRecord[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...candidates].sort((a, b) => {
    if (field === 'slNo') {
      return (a.slNo - b.slNo) * factor;
    }
    if (field === 'regNo') {
      return a.regNo.localeCompare(b.regNo) * factor;
    }
    const nameCompare = a.name.localeCompare(b.name) * factor;
    return nameCompare !== 0 ? nameCompare : a.slNo - b.slNo;
  });
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

export function paginateItems<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  if (items.length === 0) {
    return {
      items: [],
      page: 1,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
    };
  }

  if (pageSize <= 0 || pageSize >= items.length) {
    return {
      items: [...items],
      page: 1,
      totalPages: 1,
      startIndex: 1,
      endIndex: items.length,
    };
  }

  const totalPages = Math.ceil(items.length / pageSize);
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const zeroStart = (page - 1) * pageSize;
  const zeroEnd = Math.min(zeroStart + pageSize, items.length);

  return {
    items: items.slice(zeroStart, zeroEnd),
    page,
    totalPages,
    startIndex: zeroStart + 1,
    endIndex: zeroEnd,
  };
}

export interface TextSegment {
  text: string;
  highlighted: boolean;
}

export function splitHighlightSegments(text: string, rawQuery: string): TextSegment[] {
  const tokens = rawQuery
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (tokens.length === 0) {
    return [{ text, highlighted: false }];
  }

  const regex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length === 1) {
    return [{ text, highlighted: false }];
  }

  const tokenCheck = new RegExp(`^(?:${tokens.join('|')})$`, 'i');
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: tokenCheck.test(part),
    }));
}

export function candidatesToCsv(candidates: readonly CandidateRecord[]): string {
  const header = 'Sl. No.,Registration Number,Candidate Name';
  const rows = candidates.map((c) => {
    const escapedName = c.name.includes(',') || c.name.includes('"')
      ? `"${c.name.replace(/"/g, '""')}"`
      : c.name;
    return `${c.slNo},${c.regNo},${escapedName}`;
  });
  return [header, ...rows].join('\n');
}
