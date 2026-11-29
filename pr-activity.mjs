import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';

function ghApi(args) {
  return execFileSync('gh', ['api', '--hostname', 'github.com', ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 30_000,
  }).trim();
}

function countPullRequests(login, state, filters) {
  const query = ['is:pr', 'author:' + login, 'is:' + state, ...filters].join(' ');
  const response = JSON.parse(ghApi([
    'search/issues', '--method', 'GET',
    '-f', 'q=' + query,
    '-F', 'per_page=1',
  ]));

  if (response.incomplete_results || !Number.isSafeInteger(response.total_count)) {
    throw new Error('GitHub did not return a complete count for ' + state + ' pull requests.');
  }
  return response.total_count;
}

function main() {
  const { values } = parseArgs({
    options: {
      repo: { type: 'string' },
      public: { type: 'boolean' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    console.log('Usage: node pr-activity.mjs [--repo OWNER/REPO] [--public] [--json]');
    return;
  }
  if (values.repo !== undefined && !/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(values.repo)) {
    throw new Error('Use --repo OWNER/REPO.');
  }

  const filters = [];
  if (values.repo) filters.push('repo:' + values.repo);
  if (values.public) filters.push('is:public');

  const login = ghApi(['user', '--jq', '.login']);
  const open = countPullRequests(login, 'open', filters);
  const merged = countPullRequests(login, 'merged', filters);

  if (values.json) {
    console.log(JSON.stringify({
      login,
      repository: values.repo ?? null,
      visibility: values.public ? 'public' : 'all',
      open,
      merged,
    }));
    return;
  }

  const scope = values.repo || 'GitHub';
  console.log(login + ' on ' + scope + (values.public ? ' (public)' : ''));
  console.log('Open pull requests: ' + open);
  console.log('Merged pull requests: ' + merged);
}

try {
  main();
} catch (error) {
  console.error('pr-activity: ' + (error.stderr?.trim() || error.message));
  process.exitCode = 1;
}
