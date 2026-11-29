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

Use `--json` when another script needs to read the result. It prints one object with `login`, `repository`, `visibility`, `open`, and `merged`. The repository is `null` for account-wide counts.

```sh
node pr-activity.mjs --public --json
```

Run the tests locally with `node --test`. They use fixture responses and do not require a GitHub login.
