function countPullRequests(api, login, state, filters) {
  const query = ['is:pr', 'author:' + login, 'is:' + state, ...filters].join(' ');
  const response = JSON.parse(api([
    'search/issues', '--method', 'GET',
    '-f', 'q=' + query,
    '-F', 'per_page=1',
  ]));

  if (response.incomplete_results || !Number.isSafeInteger(response.total_count) || response.total_count < 0) {
    throw new Error('GitHub did not return a complete count for ' + state + ' pull requests.');
  }
  return response.total_count;
}

export function loadActivity(api, { repo, publicOnly, since }) {
  const filters = [];
  if (repo) filters.push('repo:' + repo);
  if (publicOnly) filters.push('is:public');

  const login = api(['user', '--jq', '.login']);
  if (!login) throw new Error('GitHub did not return an authenticated username.');

  return {
    login,
    repository: repo ?? null,
    visibility: publicOnly ? 'public' : 'all',
    ...(since ? { since } : {}),
    open: countPullRequests(api, login, 'open', since ? [...filters, 'created:>=' + since] : filters),
    merged: countPullRequests(api, login, 'merged', since ? [...filters, 'merged:>=' + since] : filters),
  };
}
