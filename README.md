# SDGAlignment

SDG Alignment Monorepo

This monorepo was bootstrapped with [Nx](https://nx.dev)

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/) (for PostgreSQL)

## Quickstart

### 1. Clone repo and install dependencies

```bash
git clone <repo>
cd sdg-alignment
pnpm install
```

### 2. Start PostgreSQL with Docker & set up database

```bash
pnpm db:setup
```

This will:

- Start PostgreSQL in a Docker container
- Run database migrations
- Seed with test data

### 3. Start development

```bash
pnpm nx serve api   # Start API server

pnpm nx serve web   # Start web app
```

## Database Commands

| Command            | Description                                 |
| ------------------ | ------------------------------------------- |
| `pnpm docker:up`   | Start PostgreSQL container                  |
| `pnpm docker:down` | Stop PostgreSQL container                   |
| `pnpm docker:logs` | View PostgreSQL logs                        |
| `pnpm db:generate` | Generate new migrations from schema changes |
| `pnpm db:migrate`  | Apply migrations                            |
| `pnpm db:seed`     | Seed database with test data                |
| `pnpm db:studio`   | Open Drizzle Studio GUI                     |
| `pnpm db:setup`    | Full setup (start Docker + migrate + seed)  |
| `pnpm db:reset`    | Reset database (migrate + seed)             |
