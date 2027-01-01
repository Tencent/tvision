import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { withBundles } from '../build.mjs';

test('both suites can read the same isolated builds until the run ends', async () => {
  const calls = [];
  const compile = async (source, output) => {
    calls.push(source);
    await mkdir(output);
    return output;
  };
  let temp;
  await withBundles('base', 'current', async ({ baseline, current }) => {
    temp = path.dirname(current);
    assert.notEqual(baseline, current);
    for (const output of [baseline, current]) await access(output);
  }, compile);
  assert.deepEqual(calls, ['base', 'current']);
  await assert.rejects(access(temp), { code: 'ENOENT' });
});

test('failed builds and failed browser runs release their temporary files', async () => {
  for (const base of ['base', undefined]) {
    let temp;
    const compile = async (source, output) => {
      temp = path.dirname(output);
      if (base && source === 'current') throw new Error('build failed');
      await mkdir(output);
      return output;
    };
    await assert.rejects(withBundles(base, 'current', async ({ baseline }) => {
      assert.equal(baseline, undefined);
      throw new Error('browser failed');
    }, compile), base ? /build failed/ : /browser failed/);
    await assert.rejects(access(temp), { code: 'ENOENT' });
  }
});
