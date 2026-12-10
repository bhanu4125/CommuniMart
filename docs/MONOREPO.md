# CommuniMart Monorepo Structure

CommuniMart is organized as a two-package monorepo with shared root tooling:

```text
communimart/
├── client/          # React 18 + Vite + TypeScript + Tailwind CSS frontend
├── server/          # Node.js + Express + TypeScript + Mongoose backend
├── docs/            # Architecture, API, security, and community guides
├── .github/         # CI workflows and repository automation
├── .nvmrc           # Pinned Node.js LTS version (20)
└── package.json     # Root orchestrator scripts (dev, typecheck, build, seed)
```

## Root Commands
- `npm run install:all` — Install dependencies across root, server, and client.
- `npm run dev` — Start both Express API and Vite dev server concurrently.
- `npm run typecheck` — Run TypeScript type-checking across server and client.
- `npm run build` — Compile server TypeScript and bundle client production assets.
- `npm run seed` — Populate MongoDB with initial community blocks, residents, and listings.

