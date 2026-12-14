import type { BirthInput, ChartData, School } from '@/types/chart';
import type { ApiUserContext } from '@/api/contracts';
import { buildChartText, serializeChart } from '@/lib/ziwei/chart';
import { buildTemporalSnapshotsFromCore } from '@/lib/ziwei/temporal-snapshots';

/** Capture only the generated input; never read the editable form here. */
export function captureContext(chart: ChartData, input: BirthInput, school: School, profile: ApiUserContext) {
  const birthInput = { ...input };
  const dto = serializeChart(chart, school, birthInput.gender);
  if (!dto || dto.annualYear !== chart.annualYear) throw new Error('Không thể chuẩn bị lá số.');
  const anchor = chart.annualYear;
  return {
    chart: dto,
    chartText: buildChartText(chart, school, birthInput.gender),
    profile: { ...profile },
    buildTemporalSnapshots: (years: number[]) => buildTemporalSnapshotsFromCore(school, birthInput.gender, birthInput, anchor, years),
  };
}
export type SubmissionContext = ReturnType<typeof captureContext>;
