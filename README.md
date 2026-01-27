# SDG Alignment Dashboard

SDG Alignment Dashboard is a proof of concept project that summarize companies [SDG](https://social.desa.un.org/issues/disability/envision-2030/17goals-pwds) alignments.

## Quickstart

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/) (for PostgreSQL)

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
- Seed with test data and pre-calculate the SDG alignments

### 3. Run the server and the web app

#### Start the API server

```bash
pnpm nx serve api   # Start API server
```

Open a browser and navigate to [http://localhost:3001](http://localhost:3001) and verify that the server is running.

#### Start the Web applicaiton

```bash
pnpm nx serve web   # Start web app
```

Open a browser and navigate to [http://localhost:4200](http://localhost:4200) and verify that the web app is running:

![demo](https://github.com/user-attachments/assets/1f6af715-ef1f-40e3-98b9-d95da229b252)

### Misceallenous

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

This project was bootstrapped with [Nx](https://nx.dev)
