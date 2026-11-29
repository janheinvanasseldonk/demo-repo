# GitHub pull request activity

[![Checks](https://github.com/janheinvanasseldonk/demo-repo/actions/workflows/checks.yml/badge.svg)](https://github.com/janheinvanasseldonk/demo-repo/actions/workflows/checks.yml)

See how many open and merged pull requests you have on GitHub from the terminal.

Install Node.js 22 or newer and the [GitHub CLI](https://cli.github.com/), then run:

```sh
gh auth status
node pr-activity.mjs
```

If the CLI is signed out, run `gh auth login` first. Counts come from GitHub Search and include repositories your authenticated account can access. GitHub tracks achievement eligibility separately.

Use `--public` to count only activity in public repositories, or `--repo OWNER/REPO` to check a single repository. The flags can be combined.

```sh
node pr-activity.mjs --repo OWNER/REPO
node pr-activity.mjs --public
```

Use `--since YYYY-MM-DD` to count activity on or after a UTC date. The filter uses the creation date for still-open pull requests and the merge date for merged pull requests.

Use `--json` when another script needs to read the result. It prints one object with `login`, `repository`, `visibility`, `open`, and `merged`. When supplied, the date filter is included as `since`. The repository is `null` for account-wide counts.

```sh
node pr-activity.mjs --public --json
```

Use `--list` to show links to up to five matching pull requests per state, sorted by when GitHub last updated them. With JSON output, the links are included under `matches.open` and `matches.merged`.

Run the tests locally with `node --test`. They use fixture responses and do not require a GitHub login.

## Download and verify

GitHub Releases provides a tar archive of the CLI. Verify the downloaded archive before extracting it:

    gh attestation verify pr-activity.tar --repo janheinvanasseldonk/demo-repo
    tar -xf pr-activity.tar
    cd pr-activity
    node pr-activity.mjs --help
