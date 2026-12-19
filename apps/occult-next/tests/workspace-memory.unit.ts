import { describe, expect, it } from 'vitest';
import { hasUnappliedChanges, normalizeDraft, recallWorkspace, rememberWorkspace } from '../src/lib/chart/workspace-memory';
import type { BirthInput } from '@/types/chart';

const input: BirthInput = { solarDate: '2000-01-01', birthHour: 'Tý', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'luu-nien' };

describe('workspace snapshot', () => {
  it('detects unsaved input and school edits independently', () => {
    const generated = { input, school: 'nam-phai' as const };
    expect(hasUnappliedChanges({ ...input }, 'nam-phai', generated)).toBe(false);
    expect(hasUnappliedChanges({ ...input, birthHour: 'Sửu' }, 'nam-phai', generated)).toBe(true);
    expect(hasUnappliedChanges(input, 'trung-chau', generated)).toBe(true);
  });
  it('recognizes optional profile changes awaiting application', () => {
    const context = { name: 'Synthetic', occupation: '', relationship: '' };
    const generated = { input, school: 'nam-phai' as const, context };
    expect(hasUnappliedChanges(input, 'nam-phai', generated, { ...context })).toBe(false);
    expect(hasUnappliedChanges(input, 'nam-phai', generated, { ...context, occupation: 'Changed' })).toBe(true);
  });
  it('normalizes numeric browser bindings and retains the distinct draft and chart identity', () => {
    const numeric = { ...input, timezone: 7, annualYear: 2026 } as unknown as BirthInput;
    expect(normalizeDraft(numeric)).toEqual(input);
    rememberWorkspace({ input: { ...input, birthHour: 'Sửu' }, school: 'trung-chau', generated: { input, school: 'nam-phai' }, selected: 2, mode: 'reading' });
    expect(recallWorkspace()?.generated).toEqual({ input, school: 'nam-phai' });
    expect(recallWorkspace()?.school).toBe('trung-chau');
  });
});
