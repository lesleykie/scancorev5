#!/bin/bash

# ScanCore Deployment Script
# This script pulls the latest image and starts the services

echo "🚀 Deploying ScanCore CMS..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from example..."
    cp .env.example .env
    echo "📝 Please edit .env file with your configuration before running again."
    exit 1
fi

# Pull the latest image
echo "📦 Pulling latest ScanCore image..."
docker pull ghcr.io/lesleykie/scancore-v2/scancore:latest

# Stop existing services
echo "🛑 Stopping existing services..."
docker-compose down

# Start services
echo "▶️  Starting ScanCore services..."
docker-compose up -d

# Show status
echo "✅ ScanCore deployment complete!"
echo ""
echo "🌐 Access your CMS at: http://localhost:3456"
echo "🗄️  phpMyAdmin at: http://localhost:8765"
echo ""
echo "📊 Service status:"
docker-compose ps
