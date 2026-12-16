# Redpact plugin

This plugin gives Claude Code and Codex one skill, `redpact`. The skill runs a
worktree's tests through the Redpact CLI, reads its JSON verdict, writes the
work report, and sets Redpact up for a repository.

## Requirements

- The `redpact` CLI on your machine. See the install steps in the
  [main README](https://github.com/wo658/redpact#install). The skill never
  installs Redpact or runs install commands itself.
- macOS or Linux. Docker for tests that use containers.

## What it runs

- Only the `redpact` CLI, in the current worktree. Redpact runs the test
  commands your repository declares in `.redpact/settings.json`.
- Everything runs on your machine. No API keys are needed. To merge, Redpact
  starts the `claude` or `codex` CLI you are already signed in to.

## License

Apache-2.0
