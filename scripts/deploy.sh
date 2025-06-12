#!/bin/bash

set -e

# Configuration
ENVIRONMENT=${1:-staging}
IMAGE_TAG=${2:-latest}
COMPOSE_FILE="docker-compose.${ENVIRONMENT}.yml"

echo "🚀 Deploying ScanCore v2 to ${ENVIRONMENT}"
echo "📦 Using image tag: ${IMAGE_TAG}"

# Check if environment file exists
if [ ! -f ".env.${ENVIRONMENT}" ]; then
    echo "❌ Environment file .env.${ENVIRONMENT} not found!"
    exit 1
fi

# Load environment variables
export $(cat .env.${ENVIRONMENT} | xargs)

# Pull latest images
echo "📥 Pulling latest images..."
docker-compose -f ${COMPOSE_FILE} pull

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose -f ${COMPOSE_FILE} down

# Start new containers
echo "🔄 Starting new containers..."
docker-compose -f ${COMPOSE_FILE} up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Health check
echo "🏥 Performing health check..."
if curl -f http://localhost:3456/api/health; then
    echo "✅ Deployment successful!"
else
    echo "❌ Health check failed!"
    docker-compose -f ${COMPOSE_FILE} logs
    exit 1
fi

# Cleanup old images
echo "🧹 Cleaning up old images..."
docker image prune -f

echo "🎉 Deployment completed successfully!"
