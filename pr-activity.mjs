import { execFileSync } from 'node:child_process';

function ghApi(args) {
  return execFileSync('gh', ['api', '--hostname', 'github.com', ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 30_000,
  }).trim();
}

function countPullRequests(login, state) {
  const response = JSON.parse(ghApi([
    'search/issues', '--method', 'GET',
    '-f', 'q=is:pr author:' + login + ' is:' + state,
    '-F', 'per_page=1',
  ]));

  if (response.incomplete_results || !Number.isSafeInteger(response.total_count)) {
    throw new Error('GitHub did not return a complete count for ' + state + ' pull requests.');
  }
  return response.total_count;
}

try {
  const login = ghApi(['user', '--jq', '.login']);
  const open = countPullRequests(login, 'open');
  const merged = countPullRequests(login, 'merged');

  console.log(login + ' on GitHub');
  console.log('Open pull requests: ' + open);
  console.log('Merged pull requests: ' + merged);
} catch (error) {
  console.error('pr-activity: ' + (error.stderr?.trim() || error.message));
  process.exitCode = 1;
}
