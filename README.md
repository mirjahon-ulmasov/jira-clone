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

| Script                  | Description                                                                   |
| ----------------------- | ----------------------------------------------------------------------------- |
| `docker:prisma:migrate` | Run `prisma migrate dev` inside the dev Docker container                      |
| `docker:prisma:studio`  | Open Prisma Studio inside the dev Docker container.                           |
| `docker:prisma:reset`   | Reset database inside the dev Docker container (`migrate reset --skip-seed`). |

---

### Database CLI Scripts

| Script         | Description                                              |
| -------------- | -------------------------------------------------------- |
| `docker:mysql` | Open MySQL CLI inside the MySQL Docker container as root |
| `docker:redis` | Open Redis CLI inside the Redis Docker container.        |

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
    npm run docker:dev:up               # Start dev environment
    npm run dev                         # Run server with hot reload outside Docker
    npm run docker:prisma:migrate       # Apply database migrations inside dev container
    ```
### Database Permissions Development
Prisma requires additional database permissions when running migrations in development.

Connect to the MySQL container as root:
`npm run docker:mysql`

Then execute the following SQL commands:
```bash
GRANT ALL PRIVILEGES ON *.* TO 'user'@'%';
FLUSH PRIVILEGES;
```

### If other DB running with same PORT 
`netstat -ano | findstr :3307`

TCP    0.0.0.0:3307           0.0.0.0:0              LISTENING       27192
TCP    [::]:3307              [::]:0                 LISTENING       27192
TCP    [::1]:3307             [::]:0                 LISTENING       26828

`tasklist /fi "pid eq 27192"`
Image Name                     PID Session Name        Session#    Mem Usage
========================= ======== ================ =========== ============
mysqld.exe                   27192 Services                   0      8,512 K

`taskkill /F /PID 27192`