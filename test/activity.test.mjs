import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadActivity } from '../activity.mjs';

const cliPath = fileURLToPath(new URL('../pr-activity.mjs', import.meta.url));

function fakeApi(responses, calls) {
  return (args) => {
    calls.push(args);
    return responses.shift();
  };
}

test('counts open and merged pull requests for the authenticated user', () => {
  const calls = [];
  const api = fakeApi(['octo', '{"total_count":3}', '{"total_count":12}'], calls);

  assert.deepEqual(loadActivity(api, {}), {
    login: 'octo',
    repository: null,
    visibility: 'all',
    open: 3,
    merged: 12,
  });
  assert.deepEqual(calls, [
    ['user', '--jq', '.login'],
    ['search/issues', '--method', 'GET', '-f', 'q=is:pr author:octo is:open', '-F', 'per_page=1'],
    ['search/issues', '--method', 'GET', '-f', 'q=is:pr author:octo is:merged', '-F', 'per_page=1'],
  ]);
});

test('combines repository and public filters in both requests', () => {
  const calls = [];
  const api = fakeApi(['octo', '{"total_count":1}', '{"total_count":0}'], calls);
  const activity = loadActivity(api, { repo: 'octo/demo', publicOnly: true });

  assert.equal(activity.repository, 'octo/demo');
  assert.equal(activity.visibility, 'public');
  assert.equal(activity.merged, 0);
  assert.deepEqual(calls.slice(1).map(args => args[4]), [
    'q=is:pr author:octo is:open repo:octo/demo is:public',
    'q=is:pr author:octo is:merged repo:octo/demo is:public',
  ]);
});

test('reports incomplete GitHub searches as errors', () => {
  const api = fakeApi(['octo', '{"total_count":3,"incomplete_results":true}'], []);
  assert.throws(() => loadActivity(api, {}), /did not return a complete count/);
});

test('rejects an invalid repository name at the command line', () => {
  const result = spawnSync(process.execPath, [cliPath, '--repo', 'invalid'], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Use --repo OWNER\/REPO/);
});
