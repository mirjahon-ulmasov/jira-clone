# ------------ Development ------------
FROM node:22-alpine AS development

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "run", "dev"]

# ------------ Build ------------
FROM node:22-alpine AS build

WORKDIR /app

ARG DATABASE_URL

COPY package*.json ./
RUN npm install

ENV DATABASE_URL=${DATABASE_URL}

# Copy Prisma schema + config
COPY prisma ./prisma
COPY prisma.config.ts ./prisma.config.ts

# Copy the rest of the app
COPY . .

RUN npm run build

# ------------ Production ------------
FROM node:22-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

# Copy Prisma schema + config
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts

# Copy built app
COPY --from=build /app/dist ./dist

CMD ["node", "dist/server.js"]
