import type { BirthInput, School } from '@/types/chart';

/**
 * Keeps the workspace across in-app navigation. It lives only in this module, so
 * birth data is never written to storage or the URL and is gone on reload.
 */
export interface ProfileContext { name: string; occupation: string; relationship: string }

export interface WorkspaceMemory {
  input: BirthInput;
  school: School;
  context?: ProfileContext;
  analysisModule?: 'palace-overview' | 'annual-axes' | 'major-fortune' | 'monthly-flow' | null;
  generated: { input: BirthInput; school: School; context?: ProfileContext } | null;
  selected: number;
  mode: 'overview' | 'reading';
}

let saved: WorkspaceMemory | null = null;
export const rememberWorkspace = (value: WorkspaceMemory): void => { saved = value; };
export const recallWorkspace = (): WorkspaceMemory | null => saved;

/** Normalize numeric form bindings without accepting invalid calculation data. */
export function normalizeDraft(input: BirthInput): BirthInput {
  return { ...input, timezone: String(input.timezone ?? ''), annualYear: String(input.annualYear ?? '') };
}

export function hasUnappliedChanges(draft: BirthInput, school: School, generated: WorkspaceMemory['generated'], context?: ProfileContext): boolean {
  if (!generated) return false;
  const normalized = normalizeDraft(draft);
  const applied = generated.context;
  const contextChanged = context && (['name', 'occupation', 'relationship'] as const).some(key => context[key] !== (applied?.[key] ?? ''));
  return !!contextChanged || school !== generated.school || (Object.keys(normalized) as Array<keyof BirthInput>).some((key) => normalized[key] !== generated.input[key]);
}
