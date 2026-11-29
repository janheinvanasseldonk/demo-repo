const MATCH_LIMIT = 5;

function searchPullRequests(api, login, state, filters, includeMatches) {
  const query = ['is:pr', 'author:' + login, 'is:' + state, ...filters].join(' ');
  const response = JSON.parse(api([
    'search/issues', '--method', 'GET',
    '-f', 'q=' + query,
    '-F', 'per_page=' + (includeMatches ? MATCH_LIMIT : 1),
    ...(includeMatches ? ['-f', 'sort=updated', '-f', 'order=desc'] : []),
  ]));

  if (response.incomplete_results || !Number.isSafeInteger(response.total_count) || response.total_count < 0) {
    throw new Error('GitHub did not return a complete count for ' + state + ' pull requests.');
  }
  if (includeMatches && !Array.isArray(response.items)) {
    throw new Error('GitHub did not return matches for ' + state + ' pull requests.');
  }
  return response;
}

export function loadActivity(api, { repo, publicOnly, since, includeMatches }) {
  const filters = [];
  if (repo) filters.push('repo:' + repo);
  if (publicOnly) filters.push('is:public');

  const login = api(['user', '--jq', '.login']);
  if (!login) throw new Error('GitHub did not return an authenticated username.');

  const openFilters = since ? [...filters, 'created:>=' + since] : filters;
  const mergedFilters = since ? [...filters, 'merged:>=' + since] : filters;
  const open = searchPullRequests(api, login, 'open', openFilters, includeMatches);
  const merged = searchPullRequests(api, login, 'merged', mergedFilters, includeMatches);

  return {
    login,
    repository: repo ?? null,
    visibility: publicOnly ? 'public' : 'all',
    ...(since ? { since } : {}),
    open: open.total_count,
    merged: merged.total_count,
    ...(includeMatches ? {
      matches: {
        open: open.items.map(item => item.html_url),
        merged: merged.items.map(item => item.html_url),
      },
    } : {}),
  };
}
