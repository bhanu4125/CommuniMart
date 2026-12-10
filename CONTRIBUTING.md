# Contributing to CommuniMart

We welcome contributions to make CommuniMart the best hyperlocal marketplace for gated residential communities.

## Development Workflow

1. Sync with `main`:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create a scoped branch: `<type>/pr-<number>-<short-slug>` (for example, `feat/pr-14-user-registration`).
3. Install dependencies across workspaces:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
4. Copy `.env.example` to `.env` in `server/` and `client/` as needed.
5. Start MongoDB (`mongodb://localhost:27017/communimart`) and seed demo data:
   ```bash
   npm run seed
   ```
6. Launch both servers in development mode:
   ```bash
   npm run dev
   ```

## Commit Message Guidelines

Use Conventional Commits with a concise subject line and bulleted body:

- `feat:` — new user-facing or backend capability
- `fix:` — bug fix
- `refactor:` — code restructuring without behavior change
- `perf:` — performance optimization
- `docs:` — documentation updates
- `test:` — unit and integration tests
- `chore:` — tooling, CI, or dependency updates

## Pull Request Checklist

- Keep PRs focused on a single roadmap item or issue (target under 300–400 changed lines).
- Ensure no `TODO` placeholders, dead code, or stray `console.log` statements remain.
- Verify typechecking, tests, and `npm run build` pass locally before opening a PR.
- Fill out the `.github/pull_request_template.md` sections with observed verification output.
