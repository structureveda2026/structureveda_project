
# ============================================
# Stage 1: Install all dependencies
# Includes sequelize-cli for database migrations
# ============================================
FROM node:24-bookworm-slim AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --include=dev

# ============================================
# Stage 2: Migration image
# Used only for Sequelize database migrations
# ============================================
FROM dependencies AS migrator

WORKDIR /app

COPY .sequelizerc.cjs ./
COPY src/config/ ./src/config/
COPY migrations/ ./migrations/
COPY seeders/ ./seeders/
COPY src/models/ ./src/models/

CMD ["npm", "run", "migrate"]

# ============================================
# Stage 3: Production runtime image
# Runs the Express backend API
# ============================================
FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Install production dependencies only
COPY package.json package-lock.json ./

RUN npm ci --omit=dev \
    && npm cache clean --force

# Copy backend application source
COPY src/ ./src/

# Create persistent upload directory
RUN mkdir -p /app/uploads \
    && chown -R node:node /app

# Run as non-root user
USER node

EXPOSE 5000

# Start Express API directly
CMD ["node", "src/server.js"]