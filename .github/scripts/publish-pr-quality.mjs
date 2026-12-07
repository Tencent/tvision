import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { compatiblePerformance, marker, renderQualityComment } from './pr-quality-report.mjs';

const unzip = promisify(execFile);
const maxBytes = 1024 * 1024;
const artifacts = {
  coverage: ['quality-coverage-summary', 'coverage.json'],
  representative: ['quality-performance-representative', 'report.json'],
  stress: ['quality-performance-stress', 'report.json'],
};

async function readReports(github, repo, run, log, attempts) {
  if (!run) return {};
  const list = await github.paginate(github.rest.actions.listWorkflowRunArtifacts, { ...repo, run_id: run.id });
  const directory = await mkdtemp(join(tmpdir(), 'tvision-pr-quality-'));
  try {
    const reports = {};
    for (const [kind, [name, entry]] of Object.entries(artifacts)) {
      const attempt = attempts[kind] ?? run.run_attempt ?? 1;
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

async function readExecution(github, repo, run, log) {
  const jobs = new Map();
  const attempts = {};
  const pending = new Set(['Unit tests', 'Browser performance']);
  for (let attempt = run.run_attempt ?? 1; attempt >= 1; attempt--) {
    const batch = await github.paginate(github.rest.actions.listJobsForWorkflowRunAttempt, {
      ...repo, run_id: run.id, attempt_number: attempt,
    });
    for (const job of batch) {
      if (!pending.has(job.name)) continue;
      const latest = jobs.get(job.name);
      // GitHub repeats reused jobs in rerun responses with the same start time.
      if (latest && (!job.started_at || latest.started_at !== job.started_at)) {
        pending.delete(job.name);
        continue;
      }
      jobs.set(job.name, latest ?? job);
      if (job.name === 'Unit tests') attempts.coverage = attempt;
      if (job.name === 'Browser performance') {
        attempts.representative = attempt;
        attempts.stress = attempt;
      }
    }
    if (!pending.size) break;
  }
  return {
    reports: await readReports(github, repo, run, log, attempts),
    statuses: getJobStatuses([...jobs.values()]),
  };
}

async function readHistory(github, repo, run, repository, pr, current, log) {
  const previous = { sources: {} };
  const missing = new Set(Object.keys(current));
  const search = async (event, branch, matches) => {
    if (!missing.size) return;
    const { data: { workflow_runs: candidates } } = await github.rest.actions.listWorkflowRuns({
      ...repo, workflow_id: run.workflow_id, event, branch, status: 'completed', per_page: 10,
    });
    for (const prior of candidates) {
      if (!missing.size) break;
      if (!matches(prior) || prior.run_number >= run.run_number) continue;
      const { reports, statuses } = await readExecution(github, repo, prior, log);
      const comparable = [...missing].filter(kind => reports[kind]
        && (kind === 'coverage' || compatiblePerformance(reports[kind], current[kind])));
      if (!comparable.length) continue;
      for (const kind of comparable) {
        if (statuses[kind] !== 'success') continue;
        previous[kind] = reports[kind];
        previous.sources[kind] = { run: prior, event };
        missing.delete(kind);
      }
    }
  };
  await search('push', pr.base.ref, () => true);
  if (run.head_repository.id === repository.id) {
    await search('pull_request', pr.head.ref, prior => prior.head_repository?.id === repository.id
      && prior.pull_requests?.some(reference => reference.number === pr.number && reference.base?.ref === pr.base.ref));
  }
  return previous;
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
  const { reports: current, statuses } = await readExecution(github, repo, run, log);
  if (statuses.coverage === 'skipped' && statuses.representative === 'skipped') return;

  const runBase = `${context.serverUrl}/${repo.owner}/${repo.repo}/actions/runs/`;
  const runUrl = item => `${runBase}${item.id}/attempts/${item.run_attempt ?? 1}`;
  const previous = await readHistory(github, repo, run, repository, pr, current, log);
  for (const source of Object.values(previous.sources)) {
    source.url = runUrl(source.run);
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
