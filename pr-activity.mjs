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
      list: { type: 'boolean' },
      since: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    console.log('Usage: node pr-activity.mjs [--repo OWNER/REPO] [--public] [--since YYYY-MM-DD] [--list] [--json]');
    return;
  }
  if (values.repo !== undefined && !/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(values.repo)) {
    throw new Error('Use --repo OWNER/REPO.');
  }

  if (values.since !== undefined) {
    const parsedDate = new Date(values.since + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.since) ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== values.since) {
      throw new Error('Use --since with a valid date in YYYY-MM-DD format.');
    }
  }

  const activity = loadActivity(ghApi, {
    repo: values.repo,
    publicOnly: values.public,
    since: values.since,
    includeMatches: values.list,
  });
  if (values.json) {
    console.log(JSON.stringify(activity));
    return;
  }

  const { login, open, merged } = activity;
  const scope = values.repo || 'GitHub';
  console.log(login + ' on ' + scope + (values.public ? ' (public)' : ''));
  if (activity.since) console.log('Since ' + activity.since + ' (UTC)');
  console.log('Open pull requests: ' + open);
  for (const url of activity.matches?.open ?? []) console.log('  ' + url);
  console.log('Merged pull requests: ' + merged);
  for (const url of activity.matches?.merged ?? []) console.log('  ' + url);
}

try {
  main();
} catch (error) {
  console.error('pr-activity: ' + (error.stderr?.trim() || error.message));
  process.exitCode = 1;
}
