import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { marker, renderQualityComment } from './pr-quality-report.mjs';

const unzip = promisify(execFile);
const maxBytes = 1024 * 1024;
const artifacts = {
  coverage: ['quality-coverage-summary', 'coverage.json'],
  representative: ['quality-performance-representative', 'report.json'],
  stress: ['quality-performance-stress', 'report.json'],
};

async function readReports(github, repo, run, log) {
  if (!run) return {};
  const list = await github.paginate(github.rest.actions.listWorkflowRunArtifacts, { ...repo, run_id: run.id });
  const directory = await mkdtemp(join(tmpdir(), 'tvision-pr-quality-'));
  try {
    const reports = {};
    for (const [kind, [name, entry]] of Object.entries(artifacts)) {
      const attempt = run.run_attempt ?? 1;
      const item = list.find(artifact => artifact.name === `${name}-${attempt}` && !artifact.expired)
        ?? (attempt === 1 ? list.find(artifact => artifact.name === name && !artifact.expired) : undefined);
      if (!item || item.size_in_bytes > maxBytes) continue;
      try {
        const { data } = await github.rest.actions.downloadArtifact({
          ...repo, artifact_id: item.id, archive_format: 'zip',
        });
        const archive = Buffer.from(data);
        if (archive.length > maxBytes) continue;
        const file = join(directory, `${kind}.zip`);
        await writeFile(file, archive);
        // Read a single fixed entry to stdout. Nothing from the artifact is extracted or executed.
        const { stdout } = await unzip('unzip', ['-p', file, entry], { maxBuffer: maxBytes, timeout: 5_000 });
        const parsed = JSON.parse(stdout);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) reports[kind] = parsed;
      } catch {
        log.warning(`Ignoring unreadable ${name} from run ${run.id}.`);
      }
    }
    return reports;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export function samePullRequestHead(pr, run, repository) {
  return pr.state === 'open'
    && pr.base.repo.id === repository.id
    && pr.head.repo?.id === run.head_repository?.id
    && pr.head.ref === run.head_branch
    && pr.head.sha === run.head_sha;
}

function getJobStatuses(jobs) {
  const unit = jobs.find(job => job.name === 'Unit tests');
  const performance = jobs.find(job => job.name === 'Browser performance');
  const representative = performance?.steps?.find(step => step.name === 'Representative scenarios')?.conclusion;
  const stress = performance?.steps?.find(step => step.name === 'Stress scenarios')?.conclusion;
  return {
    coverage: unit?.conclusion,
    representative: representative && representative !== 'skipped' ? representative : performance?.conclusion,
    stress: stress ?? (performance?.conclusion === 'skipped' ? 'skipped' : undefined),
  };
}

export async function publishQualityComment(github, context, log) {
  const { workflow_run: run, repository } = context.payload;
  if (run.event !== 'pull_request' || !run.head_repository) return;
  const repo = context.repo;
  const candidates = await github.paginate(github.rest.pulls.list, {
    ...repo, state: 'open', head: `${run.head_repository.owner.login}:${run.head_branch}`,
  });
  const references = new Set(run.pull_requests?.map(pr => pr.number));
  const matches = candidates.filter(pr => (!references.size || references.has(pr.number)) && samePullRequestHead(pr, run, repository));
  if (matches.length !== 1) {
    log.notice('Quality run does not identify a single current pull request.');
    return;
  }
  const pr = matches[0];
  const currentJobs = await github.paginate(github.rest.actions.listJobsForWorkflowRunAttempt, {
    ...repo, run_id: run.id, attempt_number: run.run_attempt,
  });
  const statuses = getJobStatuses(currentJobs);
  if (statuses.coverage === 'skipped' && statuses.representative === 'skipped') return;

  const { data: { workflow_runs: history } } = await github.rest.actions.listWorkflowRuns({
    ...repo, workflow_id: run.workflow_id, branch: pr.base.ref, event: 'push', status: 'success', per_page: 1,
  });
  const historical = history[0];
  const runBase = `${context.serverUrl}/${repo.owner}/${repo.repo}/actions/runs/`;
  const runUrl = item => `${runBase}${item.id}/attempts/${item.run_attempt ?? 1}`;
  const [current, targetReports] = await Promise.all([
    readReports(github, repo, run, log),
    readReports(github, repo, historical, log),
  ]);
  let previous = targetReports;
  if (Object.keys(targetReports).length) previous.runUrl = runUrl(historical);

  // A full rerun removes the preceding attempt's artifacts. Use a separate
  // successful workflow run, whose artifacts retain their own run ID.
  if (!previous.runUrl && run.head_repository.id === repository.id) {
    const { data: { workflow_runs: priorRuns } } = await github.rest.actions.listWorkflowRuns({
      ...repo, workflow_id: run.workflow_id, branch: pr.head.ref, event: 'pull_request', status: 'success', per_page: 10,
    });
    for (const prior of priorRuns) {
      if (prior.run_number >= run.run_number || prior.head_repository?.id !== repository.id
        || !prior.pull_requests?.some(reference => reference.number === pr.number && reference.base?.ref === pr.base.ref)) continue;
      const reports = await readReports(github, repo, prior, log);
      if (!Object.keys(reports).length) continue;
      previous = { ...reports, runUrl: runUrl(prior), runLabel: '本 PR 上一次通过的运行' };
      break;
    }
  }
  const expected = { ...repo, pull_number: pr.number };
  const { data: fresh } = await github.rest.pulls.get(expected);
  if (!samePullRequestHead(fresh, run, repository)) return;

  const issue = { ...repo, issue_number: pr.number };
  const body = renderQualityComment({
    current, previous, statuses,
    meta: { sha: run.head_sha, runNumber: run.run_number, attempt: run.run_attempt, runUrl: runUrl(run) },
  });
  for await (const { data: comments } of github.paginate.iterator(github.rest.issues.listComments, issue)) {
    const existing = comments.find(comment => comment.user?.login === 'github-actions[bot]' && comment.body?.includes(marker));
    if (!existing) continue;
    const [, oldRun, oldAttempt] = existing.body.match(/<!-- quality-run:(\d+):(\d+) -->/) ?? [];
    if (+oldRun > run.run_number || (+oldRun === run.run_number && +oldAttempt > run.run_attempt)) return;
    if (existing.body !== body) {
      await github.rest.issues.updateComment({ ...repo, comment_id: existing.id, body });
    }
    return;
  }
  await github.rest.issues.createComment({ ...issue, body });
}

// Same-repository PRs can publish after the read-only measurement jobs without
// waiting for a newly added workflow_run file to reach the default branch.
export async function publishCurrentQualityComment(github, context, log) {
  const { repository, pull_request: pr } = context.payload;
  if (!pr || pr.head.repo?.id !== repository.id || pr.user?.login === 'dependabot[bot]') return;
  const { data: run } = await github.rest.actions.getWorkflowRun({ ...context.repo, run_id: context.runId });
  await publishQualityComment(github, {
    repo: context.repo,
    serverUrl: context.serverUrl,
    payload: {
      repository,
      workflow_run: {
        ...run,
        head_repository: pr.head.repo,
        head_branch: pr.head.ref,
        head_sha: pr.head.sha,
        pull_requests: [{ number: pr.number }],
      },
    },
  }, log);
}
