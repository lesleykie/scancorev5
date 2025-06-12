#!/bin/bash

set -e

ENVIRONMENT=${1:-preview}
BRANCH=${2:-$(git branch --show-current)}

echo "🚀 Deploying ScanCore v2 to v0 ($ENVIRONMENT)"
echo "📦 Branch: $BRANCH"

# Check if v0 CLI is installed
if ! command -v v0 &> /dev/null; then
    echo "📦 Installing v0 CLI..."
    npm install -g @v0/cli@beta
fi

# Navigate to the Next.js app directory
cd docker-data/scancore

# Ensure dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm ci --prefer-offline
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Build the application
echo "🏗️ Building application..."
npm run build

# Deploy based on environment
if [ "$ENVIRONMENT" = "production" ]; then
    echo "🎯 Deploying to production..."
    v0 deploy --prod=true --confirm
else
    echo "🔍 Deploying to preview..."
    v0 deploy --prod=false --confirm
fi

echo "✅ Deployment completed!"
