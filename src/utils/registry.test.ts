import test from 'node:test';
import assert from 'node:assert/strict';
import { CANDIDATES, CUTOFF_MARKS } from '../data/candidates';
import {
  DEFAULT_PIN,
  candidatesToCsv,
  filterCandidates,
  isValidPinFormat,
  paginateItems,
  sortCandidates,
  splitHighlightSegments,
  verifyPin,
} from './registry';

test('dataset integrity: contains all 720 sequential candidates with unique valid registration numbers', () => {
  assert.equal(CANDIDATES.length, 720);
  const seenRegNos = new Set<string>();

  CANDIDATES.forEach((candidate, idx) => {
    assert.equal(candidate.slNo, idx + 1, `Expected Sl. No. ${idx + 1}`);
    assert.match(candidate.regNo, /^UPP\d{8}HG$/, `Invalid Reg No at ${candidate.slNo}: ${candidate.regNo}`);
    assert.ok(candidate.name.length > 0, `Empty name at ${candidate.slNo}`);
    assert.ok(!seenRegNos.has(candidate.regNo), `Duplicate Reg No: ${candidate.regNo}`);
    seenRegNos.add(candidate.regNo);
  });

  assert.equal(CANDIDATES[0].regNo, 'UPP00067334HG');
  assert.equal(CANDIDATES[0].name, 'SIDDHARTH');
  assert.equal(CANDIDATES[719].regNo, 'UPP02308617HG');
  assert.equal(CANDIDATES[719].name, 'VIJAY SINGH');
  assert.equal(CUTOFF_MARKS.length, 5);
});

test('PIN format and verification enforce 6 numeric digits', () => {
  assert.equal(isValidPinFormat(DEFAULT_PIN), true);
  assert.equal(isValidPinFormat('12345'), false);
  assert.equal(isValidPinFormat('1234567'), false);
  assert.equal(isValidPinFormat('12ab56'), false);

  assert.equal(verifyPin(DEFAULT_PIN), true);
  assert.equal(verifyPin('000000'), false);
  assert.equal(verifyPin('20250'), false);
  assert.equal(verifyPin('998877', '998877'), true);
});

test('filterCandidates searches across Sl. No., Registration Number, and Candidate Name', () => {
  assert.equal(filterCandidates(CANDIDATES, '').length, 720);

  const byReg = filterCandidates(CANDIDATES, 'UPP00067334HG');
  assert.equal(byReg.length, 1);
  assert.equal(byReg[0].name, 'SIDDHARTH');

  const byMultiToken = filterCandidates(CANDIDATES, 'ASHUTOSH DIXIT');
  assert.equal(byMultiToken.length, 1);
  assert.equal(byMultiToken[0].slNo, 37);

  const bySl = filterCandidates(CANDIDATES, '720');
  assert.ok(bySl.some((c) => c.slNo === 720 && c.name === 'VIJAY SINGH'));
});

test('sortCandidates sorts accurately by slNo, regNo, and name', () => {
  const descSl = sortCandidates(CANDIDATES, 'slNo', 'desc');
  assert.equal(descSl[0].slNo, 720);
  assert.equal(descSl[719].slNo, 1);

  const ascName = sortCandidates(CANDIDATES, 'name', 'asc');
  assert.equal(ascName[0].name, 'AAKANSHA YADAV');
});

test('paginateItems clamps page bounds and handles all-rows mode', () => {
  const pageOne = paginateItems(CANDIDATES, 1, 50);
  assert.equal(pageOne.items.length, 50);
  assert.equal(pageOne.totalPages, 15);
  assert.equal(pageOne.startIndex, 1);
  assert.equal(pageOne.endIndex, 50);

  const lastPage = paginateItems(CANDIDATES, 99, 50);
  assert.equal(lastPage.page, 15);
  assert.equal(lastPage.items.length, 20);
  assert.equal(lastPage.startIndex, 701);
  assert.equal(lastPage.endIndex, 720);

  const allRows = paginateItems(CANDIDATES, 1, 0);
  assert.equal(allRows.items.length, 720);
  assert.equal(allRows.totalPages, 1);
});

test('splitHighlightSegments and candidatesToCsv produce expected outputs', () => {
  const segs = splitHighlightSegments('ASHUTOSH KUMAR DIXIT', 'kumar');
  assert.deepEqual(segs, [
    { text: 'ASHUTOSH ', highlighted: false },
    { text: 'KUMAR', highlighted: true },
    { text: ' DIXIT', highlighted: false },
  ]);

  const csv = candidatesToCsv(CANDIDATES.slice(0, 2));
  assert.equal(
    csv,
    'Sl. No.,Registration Number,Candidate Name\n1,UPP00067334HG,SIDDHARTH\n2,UPP01455797HG,AKASH KUMAR'
  );
});
