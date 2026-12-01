# Contributing

- Branch from `main`; one logical change per pull request.
- Commit messages follow Conventional Commits: `fix(attachments): ...`, `chore(deps): ...`.
- Fill in every section of the pull request template.
- `npm test` must pass. New behavior comes with a test.
- Commit `package-lock.json` with every dependency change, and keep exact versions in `package.json`.
- Runtime code uses Node's built-in APIs where one exists.
