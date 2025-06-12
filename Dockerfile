# Use Node.js 20 Alpine as base image
FROM node:24-alpine AS base

# Install system dependencies needed for native modules
RUN apk add --no-cache \
    libc6-compat \
    openssl \
    ca-certificates \
    python3 \
    make \
    g++

# Set working directory
WORKDIR /app

# Copy package files first for better caching
COPY docker-data/scancore/package*.json ./

# Install dependencies
RUN npm ci --no-audit --no-fund

# Copy prisma schema
COPY docker-data/scancore/prisma ./prisma/

# Generate Prisma client
RUN npx prisma generate

# Copy application code
COPY docker-data/scancore .

# Build the application
RUN npm run build

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Start the application
CMD ["npm", "start"]
