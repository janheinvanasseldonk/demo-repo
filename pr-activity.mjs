import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { loadActivity } from './activity.mjs';

function ghApi(args) {
  return execFileSync('gh', ['api', '--hostname', 'github.com', ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 30_000,
  }).trim();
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

  const activity = loadActivity(ghApi, { repo: values.repo, publicOnly: values.public });
  if (values.json) {
    console.log(JSON.stringify(activity));
    return;
  }

  const { login, open, merged } = activity;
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
