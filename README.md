# Jira Clone

## Project Scripts

This project uses **Node.js**, **TypeScript**, **Docker**, and **Prisma**. Below are the available scripts from `package.json`.

---

### Build Scripts

| Script      | Description                                 |
| ----------- | ------------------------------------------- |
| `prebuild`  | Remove the `dist` folder before building.   |
| `build`     | Compile TypeScript to JavaScript (`dist/`). |
| `postbuild` | Generate Prisma client after build.         |

---

### Development Scripts

| Script   | Description                                                   |
| -------- | ------------------------------------------------------------- |
| `predev` | Generate Prisma client before starting dev.                   |
| `dev`    | Start development server with hot reload using `ts-node-dev`. |

---

### Prisma & Database Scripts

| Script           | Description                                                                   |
| ---------------- | ----------------------------------------------------------------------------- |
| `docker:migrate` | Run `prisma migrate dev` inside the dev Docker container (`jira_api_dev`).    |
| `docker:studio`  | Open Prisma Studio inside the dev Docker container.                           |
| `docker:reset`   | Reset database inside the dev Docker container (`migrate reset --skip-seed`). |

---

### Docker Development Scripts

| Script             | Description                                                                   |
| ------------------ | ----------------------------------------------------------------------------- |
| `docker:dev:up`    | Start dev environment (`docker-compose.dev.yml`) in detached mode with build. |
| `docker:dev:down`  | Stop dev environment.                                                         |
| `docker:dev:reset` | Completely reset dev environment                                              |

---

### Production Scripts

| Script                | Description                                                          |
| --------------------- | -------------------------------------------------------------------- |
| `prestart`            | Run Prisma migrations deploy + generate client before starting prod. |
| `start`               | Start production server (`dist/server.js`).                          |
| `docker:prod:up`      | Start production environment in detached mode.                       |
| `docker:prod:down`    | Stop production environment.                                         |
| `docker:prod:rebuild` | Rebuild only the `api` service in prod and start it.                 |

---

### Usage Notes

1. **Development**
    ```bash
    npm run docker:dev:up       # Start dev environment
    npm run dev                  # Run server with hot reload outside Docker
    npm run docker:migrate       # Apply database migrations inside dev container
    ```
