import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { summarizeCoverage } from './report-component-coverage.mjs';

async function readReport(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    console.error(`未生成可读报告 ${path} — ${error.message}`);
    return null;
  }
}

const reportDir = process.env.QUALITY_REPORT_DIR || 'test-results/ci';
const coverageDir = process.env.QUALITY_COVERAGE_DIR || 'coverage';
const [coverage, vitest] = await Promise.all([
  readReport(join(coverageDir, 'coverage-final.json')),
  readReport(join(reportDir, 'vitest.json')),
]);
await mkdir(reportDir, { recursive: true });
await writeFile(join(reportDir, 'coverage.json'), JSON.stringify({
  coverage: coverage ? summarizeCoverage(coverage) : null,
  tests: vitest ? {
    total: vitest.numTotalTests, passed: vitest.numPassedTests, failed: vitest.numFailedTests,
  } : null,
}) + '\n');
