# Stage 1: Dependency Builder
FROM node:22-bookworm AS deps

WORKDIR /app

# Install build tools needed for native modules (node-gyp)
# These are heavy and we don't need them in the final image
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

# Stage 2: Final Builder Image
FROM node:22-bookworm-slim

LABEL maintainer="ObsidianClone Team"
LABEL description="Optimized Build environment for Obsidian Clone"

WORKDIR /app

# Install only the libraries required by electron-builder to package the app
# We skip python/make/g++ here to save space
RUN apt-get update && apt-get install -y \
    libx11-dev \
    libxkbfile-dev \
    libsecret-1-dev \
    rpm \
    && rm -rf /var/lib/apt/lists/*

# Copy node_modules from the deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

CMD ["npm", "run", "electron:build", "--", "--linux"]
