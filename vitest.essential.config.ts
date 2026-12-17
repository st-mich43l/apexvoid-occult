import { mergeConfig } from 'vitest/config';
import baseConfig from './vite.config.ts';

/**
 * Fast correctness and application regression set for required CI.
 * The full Vitest corpus remains available with `npm test` and runs in the
 * manually triggered extended-validation workflow.
 */
export default mergeConfig(baseConfig, {
  test: {
    include: [
      'src/App.test.tsx',
      'src/api/__tests__/contracts.test.ts',
      'src/components/bazi/BaziChart.test.tsx',
      'src/components/ziwei/ChartPage.test.tsx',
      'src/components/ziwei/ai-chat/AiChat.test.tsx',
      'src/components/ziwei/ai-chat/AiChat.temporal.test.tsx',
      'src/components/ziwei/chart/CompactChart.test.tsx',
      'src/components/ziwei/annual-axes/AnnualAxesSection.test.tsx',
      'src/components/ziwei/major-fortune/MajorFortuneSection.test.tsx',
      'src/components/ziwei/monthly-flow/MonthlyFlowSection.test.tsx',
      'src/lib/calendar/solar-terms.test.ts',
      'src/lib/bazi/**/*.test.ts',
      'src/lib/ziwei/annual-flow.test.ts',
      'src/lib/ziwei/chart.test.ts',
      'src/lib/ziwei/golden.test.ts',
      'src/lib/ziwei/star-classification.test.ts',
      'src/lib/ziwei/__tests__/calculation-input.test.ts',
      'src/lib/ziwei/__tests__/luu-nguyet-calendar.test.ts',
      'src/lib/ziwei/__tests__/policy-mutagen-characterization.test.ts',
      'src/lib/ziwei/__tests__/policy-registry.test.ts',
      'src/lib/ziwei/__tests__/runtime-contract-serialize.test.ts',
      'src/lib/ziwei/__tests__/runtime-contract-stateless.test.ts',
      'src/lib/ziwei/__tests__/school-boundaries.test.ts',
      'src/lib/ziwei/__tests__/temporal-snapshots.test.ts',
      'src/lib/ziwei/analysis/modules/annual-axes/__tests__/{aggregate,analyze,collect-domain-frames,collect-focal-evidence,collect-mutagen-evidence,normalize,resolvers,released-v0.10-routing,trung-chau-regression-lock}.test.ts',
      'src/lib/ziwei/analysis/modules/major-fortune/__tests__/{aggregate,collect-major-frames,collect-star-evidence,collect-transformation-evidence,detect-disabled-interactions,normalize,resolve-context}.test.ts',
      'src/lib/ziwei/analysis/modules/major-fortune/v0.3-ordinal/__tests__/evaluate-ordinal.test.ts',
      'src/lib/ziwei/analysis/modules/major-fortune/v0.3-ordinal/__tests__/evaluate-purity.test.ts',
      'src/lib/ziwei/analysis/modules/major-fortune/v0.3-ordinal/adapter/__tests__/adapter.test.ts',
      'src/lib/ziwei/analysis/modules/monthly-flow/__tests__/{analyze,collect-monthly-frame,collect-monthly-transformation-evidence,normalize,resolve-month-contexts,resolve-monthly-flow-annual-domains,year-status-and-transformations}.test.ts',
      'src/lib/ziwei/analysis/modules/monthly-flow/v0.3-production/__tests__/*.test.ts',
      'src/lib/ziwei/analysis/modules/palace-overview/__tests__/{analyze-all,brightness-polarity,normalize-result,tu-hoa-transform,transformation-matrix}.test.ts',
    ],
  },
});
