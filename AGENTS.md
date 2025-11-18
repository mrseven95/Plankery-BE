# Repository Guidelines

## Project Structure & Module Organization
- Application source lives in `src/`, organized as:
  - `src/modules/` – feature modules (controllers, services, DTOs).
  - `src/common/` – shared helpers, interceptors, and utilities.
  - `src/configs/` – application and infrastructure configuration.
- Compiled output is written to `dist/` (do not edit).
- Tests live in `src/**/*.spec.ts` (unit) and `test/` (e2e, e.g. `test/app.e2e-spec.ts`).

## Build, Test, and Development Commands
- `yarn start:dev` – run the API locally with live reload.
- `yarn build` – compile TypeScript to `dist/`.
- `yarn test` / `yarn test:watch` – run Jest unit tests.
- `yarn test:cov` – run tests with coverage.
- `yarn test:e2e` – run end-to-end tests in `test/`.
- `yarn lint` – run ESLint; fix simple issues.
- `yarn format` – apply Prettier formatting to `src/` and `test/`.

## Coding Style & Naming Conventions
- Use TypeScript, following NestJS patterns: `XModule`, `XService`, `XController`, `XDto`.
- Keep files small and feature-focused inside `src/modules/<feature>/`.
- Rely on `yarn format` and `yarn lint` instead of manual style tweaks.
- Prefer explicit return types and interfaces over `any`.

## Testing Guidelines
- Add or update tests for all non-trivial changes.
- Unit tests: place `*.spec.ts` beside the code under `src/`.
- E2E tests: add `*.e2e-spec.ts` under `test/`.
- Aim to keep `yarn test:cov` green; avoid regressions in existing coverage.

## Commit & Pull Request Guidelines
- Use clear, descriptive commit messages in imperative style, e.g. `Add user auth module`.
- Keep commits and PRs scoped and focused on one concern.
- PR description should include: summary, motivation, testing performed (`yarn test`, `yarn test:e2e`, etc.), and any breaking changes.
- Link related issues and include screenshots or sample requests/responses for API changes when helpful.

## Agent-Specific Notes
- These guidelines apply to the entire repository. If you add submodules with distinct rules, create additional `AGENTS.md` files in those directories.
