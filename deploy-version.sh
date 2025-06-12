#!/bin/bash

# Deploy specific version of ScanCore
VERSION=${1:-latest}

echo "🚀 Deploying ScanCore CMS version: $VERSION"

# Set version in environment
export SCANCORE_VERSION=$VERSION

# Pull the specific version
echo "📦 Pulling ScanCore image version $VERSION..."
docker pull ghcr.io/lesleykie/scancore-v2/scancore:$VERSION

# Deploy using version-specific compose file
echo "▶️  Starting ScanCore services..."
docker-compose -f docker-compose.version.yml down
docker-compose -f docker-compose.version.yml up -d

echo "✅ ScanCore $VERSION deployment complete!"
echo "🌐 Access your CMS at: http://localhost:3456"
