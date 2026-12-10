# Contributing Guide

This guide defines the branching, commit, Pull Request (PR), and code review workflow for the five-person team working on `fzrilsh/dompet-digital-kampus`.

## 1. Branching Workflow (GitHub Flow)

`main` is the only permanent branch and must stay buildable with passing CI checks at all times. Direct pushes to `main` are blocked, so every change goes through a Pull Request.

Create working branches from the latest `main` using the format `<type>/<TASK-ID>-<short-description>`:
- `feat/BE-02-transfer-service`
- `feat/FE-02-transfer-page`
- `fix/BE-01-problem-details`
- `test/TEST-02-double-pay`
- `docs/D-06-adr`
- `chore/S-05-docker-postgres`

## 2. Commits and PR Titles (Conventional Commits)

This repository uses Squash and Merge, so the PR title becomes the commit message on `main`. The `PR Title Check` workflow validates every PR title automatically.

Use `<type>(<scope>): <short summary>` with one of these types:
- `feat`: new feature
- `fix`: bug fix
- `docs`: documentation (`README`, ADR, OpenAPI, diagrams)
- `test`: adding or updating tests
- `refactor`: code cleanup without changing behavior
- `chore`: repository setup, configuration, or dependencies
- `ci`: GitHub Actions workflow changes
- `build`: Dockerfile or build script changes

Examples:
- `feat(transfer): implement idempotent transfer with row locking`
- `fix(auth): return 401 problem details on expired token`
- `test(transfer): add concurrent double-pay test T-02`

Each team member must commit using their own personal GitHub account.

## 3. Pull Requests and Code Review

1. Keep each PR small and focused (under 400 changed lines when possible).
2. Every PR requires at least one team approval plus approval from the relevant Code Owner.
3. PRs touching transfers, balances, idempotency, or Prisma schemas (`TransferService`, `TopupService`, `backend/prisma/`) must carry the `special-case` label and be reviewed by Fazril (P1).
4. Review PRs within 24 hours of opening, prioritizing critical-path tasks.
5. Prefix review comments so expectations stay clear:
   - `blocker:` must be fixed before merge
   - `suggestion:` optional improvement
   - `question:` needs clarification from the author
6. Resolve all review threads and wait for green CI checks before merging.

## 4. Handling Secrets and Credentials

Never commit `.env` files, real database passwords, private keys, or `JWT_SECRET` values. Keep sensitive configuration in a local `.env` file and update `.env.example` with placeholder values whenever adding new environment variables. GitHub Secret Scanning and Push Protection are enabled on this repository.
