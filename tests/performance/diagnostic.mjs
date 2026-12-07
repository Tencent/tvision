import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { cpus, availableParallelism, release, totalmem } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

async function readOptional(path) {
  return readFile(path, 'utf8').catch(() => '');
}

async function processes(rootPid) {
  const dirs = await readdir('/proc');
  const running = await Promise.all(dirs.filter(name => /^\d+$/.test(name)).map(async pid => {
    const stat = await readOptional(`/proc/${pid}/stat`);
    if (!stat) return null;
    const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
    return { pid: Number(pid), parent: Number(fields[1]), ticks: Number(fields[11]) + Number(fields[12]), rssPages: Number(fields[21]) };
  }));
  const children = new Map();
  for (const item of running.filter(Boolean)) {
    const siblings = children.get(item.parent) ?? [];
    siblings.push(item);
    children.set(item.parent, siblings);
  }
  const root = running.find(item => item?.pid === rootPid);
  const tree = root ? [root] : [];
  for (const item of tree) tree.push(...(children.get(item.pid) ?? []));
  return Promise.all(tree.map(async item => {
    const cmd = await readOptional(`/proc/${item.pid}/cmdline`);
    const type = item.pid === rootPid ? 'browser' : cmd.match(/--type=([^\0 ]+)/)?.[1] ?? 'other';
    const thread = type === 'renderer' ? await readOptional(`/proc/${item.pid}/task/${item.pid}/stat`) : '';
    const fields = thread.slice(thread.lastIndexOf(')') + 2).split(' ');
    return { ...item, type, mainThreadTicks: thread ? Number(fields[11]) + Number(fields[12]) : null };
  }));
}

export async function diagnoseLine(browser, context, url, scenario = 'line-1000000-unsampled') {
  if (process.platform !== 'linux') throw new Error('Chromium process diagnostics require Linux /proc.');
  const directory = process.env.PERF_DIAGNOSTIC_DIR ?? 'test-results/ci/diagnostic';
  await mkdir(directory, { recursive: true });
  const timeline = join(directory, 'timeline.jsonl');
  await writeFile(timeline, '');
  const start = performance.now();
  const log = (event, details) => {
    const entry = { event, hostElapsedMs: Math.round(performance.now() - start), ...details };
    appendFileSync(timeline, JSON.stringify(entry) + '\n');
    if (event !== 'resources') process.stdout.write(JSON.stringify(entry) + '\n');
  };
  const getconf = key => Number(execFileSync('getconf', [key], { encoding: 'utf8' }));
  const ticks = getconf('CLK_TCK');
  const pageSize = getconf('PAGESIZE');
  const cdp = await browser.newBrowserCDPSession();
  const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
  const { id: browserPid } = processInfo.find(item => item.type === 'browser');
  await cdp.detach();
  log('environment', {
    scenario, warmups: scenario === 'line-10000' ? 2 : 0,
    samples: scenario === 'line-10000' ? 7 : 1,
    cpu: cpus()[0]?.model, logicalCpus: availableParallelism(), ramBytes: totalmem(),
    kernel: release(), chrome: browser.version(), browserPid,
    cpuQuota: (await readOptional('/sys/fs/cgroup/cpu.max')).trim(),
    memoryLimit: (await readOptional('/sys/fs/cgroup/memory.max')).trim(),
  });
  await context.addInitScript(id => { window.renderDiagnosticScenario = id; }, scenario);
  const page = await context.newPage();
  let stopped = false;
  let lastPhase;
  let previous = new Map();
  let lastAt = performance.now();
  page.on('console', message => {
    const prefix = 'TVISION_DIAGNOSTIC ';
    if (!message.text().startsWith(prefix)) return;
    lastPhase = JSON.parse(message.text().slice(prefix.length));
    log('phase', lastPhase);
  });
  const monitor = (async () => {
    while (!stopped) {
      const [tree, meminfo, cpuStat, memoryEvents] = await Promise.all([
        processes(browserPid), readOptional('/proc/meminfo'),
        readOptional('/sys/fs/cgroup/cpu.stat'), readOptional('/sys/fs/cgroup/memory.events'),
      ]);
      const now = performance.now();
      const percent = (current, before) => Number.isFinite(current) && Number.isFinite(before) && now > lastAt
        ? Math.round((current - before) * 100_000 / (ticks * (now - lastAt))) : null;
      const browserProcesses = tree.map(item => ({
        pid: item.pid, type: item.type, rssBytes: item.rssPages * pageSize,
        cpuPct: percent(item.ticks, previous.get(item.pid)?.ticks),
        mainThreadCpuPct: percent(item.mainThreadTicks, previous.get(item.pid)?.mainThreadTicks),
      }));
      log('resources', {
        browserProcesses, availableRamKiB: Number(meminfo.match(/^MemAvailable:\s+(\d+)/m)?.[1]) || null,
        cpuStat: cpuStat.trim(), memoryEvents: memoryEvents.trim(),
      });
      previous = new Map(tree.map(item => [item.pid, item]));
      lastAt = now;
      await delay(1000);
    }
  })().catch(error => log('monitorError', { message: error.message }));
  const timer = new AbortController();
  let timedOut = false;
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.runRenderDiagnostic);
    const metrics = await Promise.race([
      page.evaluate(async count => {
        const samples = [];
        for (let index = 0; index < count; index++) samples.push(await window.runRenderDiagnostic());
        return count === 1 ? samples[0] : samples;
      }, scenario === 'line-10000' ? 9 : 1),
      delay(Number(process.env.PERF_DIAGNOSTIC_TIMEOUT_MS ?? 90_000), null, { signal: timer.signal }).then(() => {
        timedOut = true;
        throw new Error(`Host-side diagnostic deadline exceeded (${Number(process.env.PERF_DIAGNOSTIC_TIMEOUT_MS ?? 90_000) / 1000} s)`);
      }),
    ]);
    log('result', { metrics });
  } catch (error) {
    log('diagnosticFailure', { message: error.message, lastPhase });
    process.exitCode = 1;
    if (timedOut && browser.isConnected()) process.kill(browserPid, 'SIGKILL');
  } finally {
    timer.abort();
    stopped = true;
    await monitor;
    if (!timedOut) await page.close();
  }
}
